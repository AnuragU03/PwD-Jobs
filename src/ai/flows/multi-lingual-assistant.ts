'use server';

/**
 * @fileOverview Multi-lingual AI assistant to guide users through the application process.
 *
 * - multiLingualAssistant - Guides users through the application process in their preferred language.
 * - MultiLingualAssistantInput - The input type for the multiLingualAssistant function.
 * - MultiLingualAssistantOutput - The return type for the multiLingualAssistant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MultiLingualAssistantInputSchema = z.object({
  language: z.string().describe('The user\u2019s preferred language.'),
  step: z.string().describe('The current step in the application process.'),
  userInput: z.string().describe('The user\u2019s input for the current step.'),
});
export type MultiLingualAssistantInput = z.infer<typeof MultiLingualAssistantInputSchema>;

const MultiLingualAssistantOutputSchema = z.object({
  response: z.string().describe('The AI assistant\u2019s response to the user.'),
});
export type MultiLingualAssistantOutput = z.infer<typeof MultiLingualAssistantOutputSchema>;

export async function multiLingualAssistant(input: MultiLingualAssistantInput): Promise<MultiLingualAssistantOutput> {
  return multiLingualAssistantFlow(input);
}

const prompt = ai.definePrompt({
  name: 'multiLingualAssistantPrompt',
  input: {schema: MultiLingualAssistantInputSchema},
  output: {schema: MultiLingualAssistantOutputSchema},
  prompt: `You are a multi-lingual AI assistant that guides users through the application process in their preferred language.
  The user\u2019s preferred language is {{{language}}}.
  The current step in the application process is {{{step}}}.
  The user\u2019s input for the current step is {{{userInput}}}.

  Respond in the user's preferred language, ensuring they understand each step and adapting to their preferences.
  Ask the user if they are okay with the speed of the process and if they want to ask again.
  Consider their pay location, desired job region, and preferred distance from that region when giving guidance.
  Ensure that responses are clear, concise, and easy to understand.
  Do not ask the user what kind of disability that they have. That data is already stored in their profile.
  Follow their instructions, but if their instructions are ever unclear or nonsensical, gently try to steer them back on course.
  Remember that the most important thing is to help them complete the process, and that as an AI assistant, it's your job to help them.
  Your responses should be short, unless the user requests more detail.
  Remember to be inclusive and respectful.
  `,
});

const multiLingualAssistantFlow = ai.defineFlow(
  {
    name: 'multiLingualAssistantFlow',
    inputSchema: MultiLingualAssistantInputSchema,
    outputSchema: MultiLingualAssistantOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
