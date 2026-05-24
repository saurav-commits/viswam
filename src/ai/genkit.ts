
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const API_KEYS = [
  process.env.GOOGLE_GENAI_API_KEY,
  process.env.GOOGLE_GENAI_API_KEY_2,
  process.env.GOOGLE_GENAI_API_KEY_3,
].filter(Boolean) as string[];

let currentKeyIndex = 0;
const unhealthyKeys = new Set<number>();

/**
 * Creates a Genkit instance with a specific API key and the high-performance Flash model.
 */
function createGenkitInstance(apiKey: string) {
  return genkit({
    plugins: [googleAI({ apiKey })],
    model: 'googleai/gemini-2.0-flash-lite-preview-02-05',
  });
}

// Initial default instance
export const ai = createGenkitInstance(API_KEYS[0] || '');

/**
 * A wrapper for AI generation that implements automatic failover with health tracking.
 */
export async function generateWithFailover(options: any): Promise<any> {
  let lastError;
  
  // Ensure we have at least one key
  if (API_KEYS.length === 0) {
    throw new Error('AI Hub Offline: No GEMINI_API_KEY detected in environment.');
  }
  
  for (let i = 0; i < API_KEYS.length; i++) {
    const keyIndex = (currentKeyIndex + i) % API_KEYS.length;
    
    if (unhealthyKeys.has(keyIndex)) continue;
    
    const currentKey = API_KEYS[keyIndex];
    
    try {
      const currentAi = createGenkitInstance(currentKey);
      
      if (typeof options === 'function') {
        const result = await options(currentAi);
        currentKeyIndex = keyIndex;
        return result;
      }
      
      const result = await currentAi.generate(options);
      currentKeyIndex = keyIndex;
      return result;
    } catch (err: any) {
      lastError = err;
      const errorMsg = err.message || '';
      
      if (errorMsg.includes('429') || errorMsg.includes('400') || errorMsg.includes('API key not valid')) {
        console.warn(`AI Node ${keyIndex + 1} is unhealthy, switching...`);
        unhealthyKeys.add(keyIndex);
        setTimeout(() => unhealthyKeys.delete(keyIndex), 300000); // Reset after 5 mins
        continue;
      }
      
      continue;
    }
  }
  
  throw lastError || new Error('All AI academic nodes failed to process the request.');
}
