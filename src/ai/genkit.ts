
import { genkit, type GenerateOptions, type GenerateResponse } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const API_KEYS = [
  process.env.GOOGLE_GENAI_API_KEY,
  process.env.GOOGLE_GENAI_API_KEY_2,
  process.env.GOOGLE_GENAI_API_KEY_3,
].filter(Boolean) as string[];

let currentKeyIndex = 0;

/**
 * Creates a Genkit instance with a specific API key.
 */
function createGenkitInstance(apiKey: string) {
  return genkit({
    plugins: [googleAI({ apiKey })],
    model: 'googleai/gemini-1.5-flash',
  });
}

export const ai = createGenkitInstance(API_KEYS[0] || '');

/**
 * A wrapper for ai.generate that implements automatic failover.
 */
export async function generateWithFailover(options: any): Promise<any> {
  let lastError;
  
  // Try each key in the pool
  for (let i = 0; i < API_KEYS.length; i++) {
    const keyIndex = (currentKeyIndex + i) % API_KEYS.length;
    const currentKey = API_KEYS[keyIndex];
    
    try {
      const currentAi = createGenkitInstance(currentKey);
      
      // If options is a prompt function, call it with the instance
      if (typeof options === 'function') {
        return await options(currentAi);
      }
      
      return await currentAi.generate(options);
    } catch (err: any) {
      lastError = err;
      console.warn(`AI Key ${keyIndex + 1} failed, trying next...`, err.message);
      
      // If it's a 429 or 400 (Invalid Key), move to next
      if (err.message?.includes('429') || err.message?.includes('400')) {
        currentKeyIndex = (keyIndex + 1) % API_KEYS.length;
        continue;
      }
      
      // For other errors, we might still want to try next key
      currentKeyIndex = (keyIndex + 1) % API_KEYS.length;
    }
  }
  
  throw lastError;
}
