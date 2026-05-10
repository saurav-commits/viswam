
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
 * Creates a Genkit instance with a specific API key and the ultra-fast 2.0 Flash Lite model.
 */
function createGenkitInstance(apiKey: string) {
  return genkit({
    plugins: [googleAI({ apiKey })],
    model: 'googleai/gemini-2.0-flash-lite-preview-02-05',
  });
}

export const ai = createGenkitInstance(API_KEYS[0] || '');

/**
 * A wrapper for AI generation that implements automatic failover with health tracking.
 */
export async function generateWithFailover(options: any): Promise<any> {
  let lastError;
  
  for (let i = 0; i < API_KEYS.length; i++) {
    const keyIndex = (currentKeyIndex + i) % API_KEYS.length;
    
    if (unhealthyKeys.has(keyIndex)) continue;
    
    const currentKey = API_KEYS[keyIndex];
    
    try {
      const currentAi = createGenkitInstance(currentKey);
      
      if (typeof options === 'function') {
        const result = await options(currentAi);
        currentKeyIndex = keyIndex; // Stick with the working key
        return result;
      }
      
      const result = await currentAi.generate(options);
      currentKeyIndex = keyIndex;
      return result;
    } catch (err: any) {
      lastError = err;
      const errorMsg = err.message || '';
      
      // If it's a 429 (Rate Limit) or 400 (Invalid Key), mark it and try next
      if (errorMsg.includes('429') || errorMsg.includes('400') || errorMsg.includes('API key not valid')) {
        console.warn(`AI Key ${keyIndex + 1} is unhealthy, switching...`);
        unhealthyKeys.add(keyIndex);
        // Reset unhealthy status after 5 minutes
        setTimeout(() => unhealthyKeys.delete(keyIndex), 300000);
        continue;
      }
      
      // For other errors, just try the next key
      continue;
    }
  }
  
  throw lastError || new Error('All AI keys failed to process the request.');
}
