
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { jobCandidateMatch, JobCandidateMatchOutput } from '@/ai/flows/job-candidate-match';
import { generateCandidates, type CandidateGeneratorOutput } from '@/ai/flows/candidate-generator';
import { mockJobs, UserProfile } from '@/lib/data';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Progress } from '@/components/ui/progress';
import { User, FileText, Sparkles } from 'lucide-react';
import { useLanguage } from '@/context/language-context';



type GeneratedCandidate = CandidateGeneratorOutput['candidates'][0];

type CandidateMatch = {
    candidate: GeneratedCandidate;
    matchScore: number;
    reasons: string;
};

export default function CandidateMatches() {
    const { language } = useLanguage();
    const [postedJobs, setPostedJobs] = useState<any[]>([]);
    const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
    const [matches, setMatches] = useState<CandidateMatch[]>([]);
    const [loading, setLoading] = useState(false);
    const [generatedCandidates, setGeneratedCandidates] = useState<GeneratedCandidate[]>([]);

    useEffect(() => {
        const jobs = JSON.parse(sessionStorage.getItem('postedJobs') || '[]');
        setPostedJobs(jobs);
        if (jobs.length > 0) {
            setSelectedJobId(jobs[0].id);
        }
    }, []);

    useEffect(() => {
        if (!selectedJobId) return;

        const findMatches = async () => {
            setLoading(true);
            const selectedJob = postedJobs.find(job => job.id === selectedJobId);
            if (!selectedJob) {
                setLoading(false);
                return;
            }
            
            try {
                // Generate AI candidates based on job posting
                const result = await generateCandidates({
                    jobTitle: selectedJob.title,
                    jobDescription: selectedJob.description,
                    requiredSkills: selectedJob.requiredSkills || [],
                    accessibilityFeatures: selectedJob.accessibilityFeatures,
                    numberOfCandidates: 5
                });

                const candidateMatches: CandidateMatch[] = result.candidates.map(candidate => ({
                    candidate,
                    matchScore: candidate.matchScore,
                    reasons: `Strong match based on ${candidate.strengths.join(', ')}. Experience: ${candidate.experience}.`
                }));

                candidateMatches.sort((a, b) => b.matchScore - a.matchScore);
                setMatches(candidateMatches);
                setGeneratedCandidates(result.candidates);
            } catch (error) {
                console.error('Failed to generate candidates:', error);
            } finally {
                setLoading(false);
            }
        };

        findMatches();
    }, [selectedJobId, postedJobs]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Candidate Matches</CardTitle>
                <CardDescription>
                    See the best candidates from our talent pool for your posted jobs. Candidates are ranked by match score.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="mb-6">
                    <label htmlFor="job-select" className="text-sm font-medium mb-2 block">Select a Job Posting</label>
                    <Select onValueChange={setSelectedJobId} value={selectedJobId || ''} disabled={postedJobs.length === 0}>
                        <SelectTrigger id="job-select">
                            <SelectValue placeholder="Select a job to see matches" />
                        </SelectTrigger>
                        <SelectContent>
                            {postedJobs.map(job => (
                                <SelectItem key={job.id} value={job.id}>{job.title}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-4">
                    {loading ? (
                        <>
                            <Skeleton className="h-40 w-full" />
                            <Skeleton className="h-40 w-full" />
                        </>
                    ) : matches.length > 0 ? (
                        matches.map((match, index) => (
                           <Card key={index} className="bg-secondary/50">
                               <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <CardTitle className="flex items-center gap-2 font-headline text-xl">
                                                <User className="w-5 h-5"/>
                                                {match.candidate.name}
                                            </CardTitle>
                                            <CardDescription>
                                                {match.candidate.email} • {match.candidate.location}
                                            </CardDescription>
                                        </div>
                                        <Badge variant={match.matchScore > 80 ? 'default' : 'secondary'} className="text-sm">
                                            {match.matchScore}% Match
                                        </Badge>
                                    </div>
                                    <Progress value={match.matchScore} className="w-full mt-4" />
                               </CardHeader>
                               <CardContent>
                                    <Accordion type="single" collapsible>
                                        <AccordionItem value="summary">
                                            <AccordionTrigger className="font-semibold">
                                                <FileText className="mr-2 h-4 w-4"/>
                                                Profile Summary
                                            </AccordionTrigger>
                                            <AccordionContent className="space-y-3">
                                                <p className="text-sm">{match.candidate.summary}</p>
                                                <div className="grid grid-cols-2 gap-4 text-sm">
                                                    <div><strong>Education:</strong> {match.candidate.education}</div>
                                                    <div><strong>Experience:</strong> {match.candidate.experience}</div>
                                                    <div><strong>Disability:</strong> {match.candidate.disabilityType}</div>
                                                </div>
                                                <div>
                                                    <strong>Skills:</strong>
                                                    <div className="flex flex-wrap gap-1 mt-1">
                                                        {match.candidate.skills.map((skill, idx) => (
                                                            <Badge key={idx} variant="outline" className="text-xs">{skill}</Badge>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div>
                                                    <strong>Accommodations Needed:</strong>
                                                    <ul className="list-disc list-inside text-xs mt-1">
                                                        {match.candidate.accommodationsNeeded.map((acc, idx) => (
                                                            <li key={idx}>{acc}</li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            </AccordionContent>
                                        </AccordionItem>
                                         <AccordionItem value="reasons">
                                            <AccordionTrigger className="font-semibold">
                                                <Sparkles className="mr-2 h-4 w-4 text-primary"/>
                                                Why they're a match
                                            </AccordionTrigger>
                                            <AccordionContent>
                                                <div className="space-y-2">
                                                    <div>
                                                        <strong>Key Strengths:</strong>
                                                        <ul className="list-disc list-inside text-sm mt-1">
                                                            {match.candidate.strengths.map((strength, idx) => (
                                                                <li key={idx}>{strength}</li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">{match.reasons}</p>
                                                </div>
                                            </AccordionContent>
                                        </AccordionItem>
                                    </Accordion>
                               </CardContent>
                           </Card>
                        ))
                    ) : (
                        <p className="text-center text-muted-foreground py-8">
                            {postedJobs.length > 0 ? 'No candidates found for this job yet.' : 'Post a job to see candidate matches.'}
                        </p>
                    )}
                </div>

            </CardContent>
        </Card>
    );
}
