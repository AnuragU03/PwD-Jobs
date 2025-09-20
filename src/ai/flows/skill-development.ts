'use server';

/**
 * @fileOverview Skill development recommendations with rehabilitation centers.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SkillDevelopmentInputSchema = z.object({
  currentSkills: z.array(z.string()).describe('Current skills of the user'),
  jobTitle: z.string().describe('Desired job title'),
  location: z.string().describe('User location for nearby centers'),
  disabilityType: z.string().describe('Type of disability for specialized programs'),
});
export type SkillDevelopmentInput = z.infer<typeof SkillDevelopmentInputSchema>;

const SkillDevelopmentOutputSchema = z.object({
  skillGaps: z.array(z.string()).describe('Skills needed to develop'),
  learningPath: z.array(z.object({
    skill: z.string(),
    priority: z.enum(['High', 'Medium', 'Low']),
    timeToLearn: z.string(),
    description: z.string(),
  })).describe('Structured learning path'),
  rehabilitationCenters: z.array(z.object({
    name: z.string(),
    location: z.string(),
    programs: z.array(z.string()),
    contact: z.string(),
    specialization: z.string(),
  })).describe('Nearby rehabilitation centers in India'),
});
export type SkillDevelopmentOutput = z.infer<typeof SkillDevelopmentOutputSchema>;

export async function getSkillDevelopmentPlan(input: SkillDevelopmentInput): Promise<SkillDevelopmentOutput> {
  return skillDevelopmentFlow(input);
}

const skillDevelopmentPrompt = ai.definePrompt({
  name: 'skillDevelopmentPrompt',
  input: { schema: SkillDevelopmentInputSchema },
  output: { schema: SkillDevelopmentOutputSchema },
  prompt: `You are an AI career counselor specializing in skill development for people with disabilities in India.

Current Skills: {{{currentSkills}}}
Desired Job: {{{jobTitle}}}
Location: {{{location}}}
Disability Type: {{{disabilityType}}}

Analyze the skill gaps and provide:
1. Skills needed to develop for the job role
2. A structured learning path with priorities and timelines
3. Rehabilitation centers in India that offer relevant training programs

Focus on:
- Practical, job-relevant skills
- Accessibility considerations for the disability type
- Real rehabilitation centers and vocational training institutes in India
- Programs specifically designed for people with disabilities
- Include major centers like National Institute for Empowerment of Persons with Multiple Disabilities (NIEPMD), Rehabilitation Council of India (RCI) affiliated centers, etc.

Provide realistic timelines and prioritize skills based on job market demand.`,
});

const skillDevelopmentFlow = ai.defineFlow(
  {
    name: 'skillDevelopmentFlow',
    inputSchema: SkillDevelopmentInputSchema,
    outputSchema: SkillDevelopmentOutputSchema,
  },
  async (input) => {
    const { output } = await skillDevelopmentPrompt(input);
    return output!;
  }
);