'use server';

/**
 * @fileOverview Job and candidate matching AI agent.
 *
 * - jobCandidateMatch - A function that handles the job and candidate matching process.
 * - JobCandidateMatchInput - The input type for the jobCandidateMatch function.
 * - JobCandidateMatchOutput - The return type for the jobCandidateMatch function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const JobCandidateMatchInputSchema = z.object({
  userProfile: z
    .string()
    .describe('The profile of the user, including skills and preferences.'),
  jobDescription: z
    .string()
    .describe('The job description provided by the employer.'),
  userLanguage: z
    .string()
    .describe('The preferred language of the user.'),
  employerLanguage:
    z.string()
    .describe('The preferred language of the employer.'),
});
export type JobCandidateMatchInput = z.infer<typeof JobCandidateMatchInputSchema>;

const JobCandidateMatchOutputSchema = z.object({
  matchScore: z
    .number()
    .describe('A score indicating the compatibility between the user and the job (0-1).'),
  translatedJobDescription: z
    .string()
    .describe('The job description translated to the user\u0027s preferred language.'),
  translatedUserProfile: z
    .string()
    .describe('The user profile translated to the employer\u0027s preferred language.'),
  reasons: z
    .string()
    .describe('Reasons for the match score.'),
});
export type JobCandidateMatchOutput = z.infer<typeof JobCandidateMatchOutputSchema>;

export async function jobCandidateMatch(input: JobCandidateMatchInput): Promise<JobCandidateMatchOutput> {
  return jobCandidateMatchFlow(input);
}

const prompt = ai.definePrompt({
  name: 'jobCandidateMatchPrompt',
  input: {schema: JobCandidateMatchInputSchema},
  output: {schema: JobCandidateMatchOutputSchema},
  prompt: `You are an expert job matching assistant.

You will receive a user profile and a job description. Your task is to determine the compatibility between the user and the job, providing a match score between 0 and 1, as well as translate the job description and user profile to each other\u0027s language.

User Profile:
{{userProfile}}

Job Description:
{{jobDescription}}

User Language:
{{userLanguage}}

Employer Language:
{{employerLanguage}}

Consider skills, experience, and preferences when determining the match score. Also consider the user and employer languages to translate the job description and user profile, respectively.

Provide the match score, translated job description, translated user profile, and reasons for the score in the output. The translated descriptions should be accurate and understandable.
`,
});

const jobCandidateMatchFlow = ai.defineFlow(
  {
    name: 'jobCandidateMatchFlow',
    inputSchema: JobCandidateMatchInputSchema,
    outputSchema: JobCandidateMatchOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
