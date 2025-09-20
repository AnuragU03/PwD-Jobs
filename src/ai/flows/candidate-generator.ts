'use server';

/**
 * @fileOverview Generate dummy candidates matching job requirements using AI.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const CandidateGeneratorInputSchema = z.object({
  jobTitle: z.string().describe('Job title from the posting'),
  jobDescription: z.string().describe('Full job description'),
  requiredSkills: z.array(z.string()).describe('Required skills for the job'),
  accessibilityFeatures: z.string().optional().describe('Accessibility features offered'),
  numberOfCandidates: z.number().default(5).describe('Number of candidates to generate'),
});
export type CandidateGeneratorInput = z.infer<typeof CandidateGeneratorInputSchema>;

const CandidateGeneratorOutputSchema = z.object({
  candidates: z.array(z.object({
    name: z.string(),
    email: z.string(),
    skills: z.array(z.string()),
    experience: z.string(),
    education: z.string(),
    disabilityType: z.string(),
    matchScore: z.number().min(0).max(100),
    strengths: z.array(z.string()),
    accommodationsNeeded: z.array(z.string()),
    location: z.string(),
    summary: z.string(),
  })).describe('Generated candidate profiles'),
});
export type CandidateGeneratorOutput = z.infer<typeof CandidateGeneratorOutputSchema>;

export async function generateCandidates(input: CandidateGeneratorInput): Promise<CandidateGeneratorOutput> {
  return candidateGeneratorFlow(input);
}

const candidateGeneratorPrompt = ai.definePrompt({
  name: 'candidateGeneratorPrompt',
  input: { schema: CandidateGeneratorInputSchema },
  output: { schema: CandidateGeneratorOutputSchema },
  prompt: `You are an AI recruiter that generates realistic candidate profiles for job postings.

Job Title: {{{jobTitle}}}
Job Description: {{{jobDescription}}}
Required Skills: {{{requiredSkills}}}
Accessibility Features: {{{accessibilityFeatures}}}
Number of Candidates: {{{numberOfCandidates}}}

Generate {{{numberOfCandidates}}} diverse candidate profiles that would realistically apply for this position. Each candidate should have:

1. Realistic Indian names and email addresses
2. Skills that partially or fully match the job requirements
3. Different types of disabilities (Visual, Hearing, Mobility, Cognitive, Speech, etc.)
4. Varying experience levels (entry, mid, senior)
5. Different educational backgrounds
6. Match scores between 60-95% (realistic range)
7. Specific strengths that make them suitable
8. Reasonable accommodation needs
9. Indian cities as locations
10. Brief professional summary

Make candidates diverse in:
- Disability types and severity
- Skill combinations (some perfect matches, some with gaps)
- Experience levels
- Geographic locations across India
- Educational backgrounds

Ensure accommodations are realistic and match the disability type.`,
});

const candidateGeneratorFlow = ai.defineFlow(
  {
    name: 'candidateGeneratorFlow',
    inputSchema: CandidateGeneratorInputSchema,
    outputSchema: CandidateGeneratorOutputSchema,
  },
  async (input) => {
    const { output } = await candidateGeneratorPrompt(input);
    return output!;
  }
);