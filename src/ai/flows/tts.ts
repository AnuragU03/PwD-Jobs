'use server';

/**
 * @fileOverview Text-to-speech generation flow using Deepgram API.
 *
 * - generateSpeech - Converts text to speech.
 * - GenerateSpeechInput - The input type for the generateSpeech function.
 * - GenerateSpeechOutput - The return type for the generateSpeech function.
 */

import { z } from 'genkit';

const DEEPGRAM_API_KEY = process.env.DEEPGRAM_API_KEY || '47b6f623c8d041760891bcc2be586ebffb171d70';
const DEEPGRAM_URL = 'https://api.deepgram.com/v1';

const GenerateSpeechInputSchema = z.object({
  text: z.string().describe('The text to be converted to speech.'),
  language: z.string().describe('The language of the text (e.g., "en", "hi", "kn", "mr").'),
});
export type GenerateSpeechInput = z.infer<typeof GenerateSpeechInputSchema>;

const GenerateSpeechOutputSchema = z.object({
  audio: z.string().describe("A data URI of the generated audio in WAV format. Format: 'data:audio/wav;base64,<encoded_data>'."),
});
export type GenerateSpeechOutput = z.infer<typeof GenerateSpeechOutputSchema>;

export async function generateSpeech(input: GenerateSpeechInput): Promise<GenerateSpeechOutput> {
  const { text, language } = input;
  const maxRetries = 3;
  let attempt = 0;

  while (attempt < maxRetries) {
    try {
      const response = await fetch(`${DEEPGRAM_URL}/speak?model=aura-asteria-en`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${DEEPGRAM_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ text })
      });

      if (!response.ok) {
        throw new Error(`Deepgram API error: ${response.status}`);
      }

      const audioBuffer = await response.arrayBuffer();
      const base64Audio = Buffer.from(audioBuffer).toString('base64');
      
      return {
        audio: `data:audio/wav;base64,${base64Audio}`
      };
    } catch (error: any) {
      attempt++;
      if (attempt < maxRetries) {
        console.warn(`TTS attempt ${attempt} failed, retrying...`, error.message);
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      } else {
        console.error('TTS generation failed after all retries:', error);
        throw error;
      }
    }
  }
  
  throw new Error('TTS generation failed after all retries.');
}