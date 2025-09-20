'use server';

/**
 * @fileOverview Speech-to-text transcription flow using Deepgram API.
 */

import { z } from 'genkit';

const DEEPGRAM_API_KEY = process.env.DEEPGRAM_API_KEY || '47b6f623c8d041760891bcc2be586ebffb171d70';
const DEEPGRAM_URL = 'https://api.deepgram.com/v1';

const TranscribeAudioInputSchema = z.object({
  audioData: z.string().describe('Base64 encoded audio data'),
  language: z.string().optional().describe('Language code (e.g., "en", "hi")'),
});
export type TranscribeAudioInput = z.infer<typeof TranscribeAudioInputSchema>;

const TranscribeAudioOutputSchema = z.object({
  transcript: z.string().describe('The transcribed text'),
  confidence: z.number().optional().describe('Confidence score'),
});
export type TranscribeAudioOutput = z.infer<typeof TranscribeAudioOutputSchema>;

export async function transcribeAudio(input: TranscribeAudioInput): Promise<TranscribeAudioOutput> {
  const { audioData, language = 'en' } = input;
  const maxRetries = 3;
  let attempt = 0;

  while (attempt < maxRetries) {
    try {
      const audioBuffer = Buffer.from(audioData, 'base64');
      
      const response = await fetch(`${DEEPGRAM_URL}/listen?model=nova-2&smart_format=true&punctuate=true&language=${language}`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${DEEPGRAM_API_KEY}`,
          'Content-Type': 'audio/wav'
        },
        body: audioBuffer
      });

      if (!response.ok) {
        throw new Error(`Deepgram API error: ${response.status}`);
      }

      const result = await response.json();
      const transcript = result.results?.channels?.[0]?.alternatives?.[0]?.transcript || '';
      const confidence = result.results?.channels?.[0]?.alternatives?.[0]?.confidence || 0;
      
      return { transcript, confidence };
    } catch (error: any) {
      attempt++;
      if (attempt < maxRetries) {
        console.warn(`STT attempt ${attempt} failed, retrying...`, error.message);
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      } else {
        console.error('STT transcription failed after all retries:', error);
        throw error;
      }
    }
  }
  
  throw new Error('STT transcription failed after all retries.');
}