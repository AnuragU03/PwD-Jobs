// src/ai/flows/skill-curator.ts
'use server';

/**
 * @fileOverview A skill curator AI agent. This file contains a Genkit flow that automatically curates a list of skills related to the user's desired job based on their profile information.
 *
 * - curateSkills - A function that handles the skill curation process.
 * - CurateSkillsInput - The input type for the curateSkills function.
 * - CurateSkillsOutput - The return type for the curateSkills function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CurateSkillsInputSchema = z.object({
  jobTitle: z.string().describe('The desired job title.'),
  profileInformation: z
    .string()
    .describe('Additional information about the user.'),
});

export type CurateSkillsInput = z.infer<typeof CurateSkillsInputSchema>;

const CurateSkillsOutputSchema = z.object({
  skills: z
    .array(z.string())
    .describe(
      'A list of relevant skills for the specified job title, curated based on the provided profile information.'
    ),
});

export type CurateSkillsOutput = z.infer<typeof CurateSkillsOutputSchema>;

export async function curateSkills(input: CurateSkillsInput): Promise<CurateSkillsOutput> {
  return curateSkillsFlow(input);
}

const curateSkillsPrompt = ai.definePrompt({
  name: 'curateSkillsPrompt',
  input: {schema: CurateSkillsInputSchema},
  output: {schema: CurateSkillsOutputSchema},
  prompt: `You are an AI skill curator that suggests a list of skills for a given job title.

  Job Title: {{{jobTitle}}}
  Profile Information: {{{profileInformation}}}

  Based on the job title and profile information, curate a list of skills that would be relevant to the job.
  The skills should be specific and actionable.
  Return the list of skills as an array of strings.
  `,
});

const curateSkillsFlow = ai.defineFlow(
  {
    name: 'curateSkillsFlow',
    inputSchema: CurateSkillsInputSchema,
    outputSchema: CurateSkillsOutputSchema,
  },
  async input => {
    const {output} = await curateSkillsPrompt(input);
    return output!;
  }
);
