
'use client';

import { useState, useEffect } from "react";
import Link from "next/link";
import { JobCard } from "@/components/job-card";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { JobCandidateMatchOutput } from "@/ai/flows/job-candidate-match";
import { jobCandidateMatch } from "@/ai/flows/job-candidate-match";
import { mockJobs, type Job, type UserProfile } from "@/lib/data";
import { AudioPlayer } from "@/components/audio-player";
import { useLanguage } from "@/context/language-context";
import { ArrowRight, Heart, ThumbsDown, X } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { useToast } from "@/hooks/use-toast";

export type MatchData = JobCandidateMatchOutput & { id: string; company: string; title: string, accessibilityFeatures: string };

export default function JobsPage() {
  const [matches, setMatches] = useState<MatchData[]>([]);
  const [unswipedMatches, setUnswipedMatches] = useState<MatchData[]>([]);
  const [loading, setLoading] = useState(true);
  const { language } = useLanguage();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [api, setApi] = useState<CarouselApi>()
  const { toast } = useToast();

  const fetchAndSetMatches = async (profile: UserProfile) => {
    setLoading(true);
    
    const postedJobs: Job[] = JSON.parse(sessionStorage.getItem('postedJobs') || '[]');
    const allJobs = [...mockJobs, ...postedJobs];

    const matchPromises = allJobs.map(job => 
      jobCandidateMatch({
        userProfile: `Skills: ${profile.skills.join(', ')}. Education: ${profile.education}. Disability: ${profile.disabilityType} (${profile.severity}% support). Location: ${profile.jobRegion}`,
        jobDescription: job.description,
        userLanguage: language,
        employerLanguage: "English"
      }).then(output => ({
        ...output,
        id: job.id,
        company: job.company,
        title: job.title,
        accessibilityFeatures: job.accessibilityFeatures
      }))
    );
    
    const results = await Promise.all(matchPromises);
    results.sort((a, b) => b.matchScore - a.matchScore);
    setMatches(results);
    setUnswipedMatches(results);
    setLoading(false);
  }

  useEffect(() => {
    const storedProfile = sessionStorage.getItem('userProfile');
    if (storedProfile) {
        const profile = JSON.parse(storedProfile);
        setUserProfile(profile);
        fetchAndSetMatches(profile);
    } else {
        setLoading(false);
    }
  }, [language]); 

  useEffect(() => {
    // Check for new jobs every 10 seconds
    const interval = setInterval(() => {
      const postedJobs: Job[] = JSON.parse(sessionStorage.getItem('postedJobs') || '[]');
      const currentMatchIds = matches.map(m => m.id);
      const hasNewJob = postedJobs.some(job => !currentMatchIds.includes(job.id));

      if (hasNewJob) {
        toast({
          title: "New Job Posted!",
          description: "A new job that might be a match for you was posted.",
          action: (
            <Button onClick={() => userProfile && fetchAndSetMatches(userProfile)}>
              Refresh
            </Button>
          ),
        });
      }
    }, 10000); // 10 seconds

    return () => clearInterval(interval);
  }, [matches, userProfile, toast]);
  
  const handleSwipe = (action: 'like' | 'dislike') => {
    if (!api) return;

    const currentJob = unswipedMatches[api.selectedScrollSnap()];
    if (!currentJob) return;

    if (action === 'like') {
        toast({
            title: "Application Sent!",
            description: `You've liked the ${currentJob.title} position at ${currentJob.company}. We've sent your profile!`,
        });
    }

    // Go to the next card
    if(api.canScrollNext()){
        api.scrollNext();
    } else {
        // If it's the last card, we can show a "no more jobs" message
        // For now, just remove it from view
        setUnswipedMatches(prev => prev.filter(match => match.id !== currentJob.id));
    }
  };

  if (loading) {
    return (
        <div className="flex flex-col items-center justify-center h-[calc(100vh-200px)]">
            <Skeleton className="h-full w-full max-w-lg rounded-lg" />
        </div>
    )
  }

  if (!userProfile) {
    return (
        <Card className="mb-8 bg-card/70 backdrop-blur-sm">
            <CardHeader>
            <CardTitle className="font-headline text-3xl text-primary">
                Create Your Profile First
            </CardTitle>
            <CardDescription className="text-lg">
                Please complete the onboarding process to see your job matches.
            </CardDescription>
            </CardHeader>
            <CardFooter>
                <Link href="/candidate/onboarding" passHref>
                    <Button>
                        Create Profile <ArrowRight className="ml-2"/>
                    </Button>
                </Link>
            </CardFooter>
        </Card>
    )
  }

  return (
    <>
        <Card className="mb-8 bg-transparent border-0 shadow-none">
            <CardHeader className="text-center">
              <CardTitle className="font-headline text-3xl text-primary">
                Your Job Matches
                <AudioPlayer text="Your Job Matches" language={language} />
              </CardTitle>
              <CardDescription className="text-lg">
                Swipe right to like a job, or left to pass. Your matches are ordered by our AI.
                <AudioPlayer text="Swipe right to like a job, or left to pass. Your matches are ordered by our AI." language={language} />
              </CardDescription>
            </CardHeader>
        </Card>
        
        {unswipedMatches.length > 0 ? (
        <div className="flex flex-col items-center gap-6">
            <Carousel setApi={setApi} className="w-full max-w-md" opts={{loop: false}}>
                <CarouselContent>
                {unswipedMatches.map((match, index) => (
                    <CarouselItem key={index}>
                        <JobCard match={match} />
                    </CarouselItem>
                ))}
                </CarouselContent>
            </Carousel>
            
            <div className="flex items-center gap-6">
                <Button variant="outline" size="icon" className="w-20 h-20 rounded-full border-4 border-destructive text-destructive hover:bg-destructive/10" onClick={() => handleSwipe('dislike')}>
                    <X className="w-10 h-10" />
                </Button>
                <Button variant="outline" size="icon" className="w-20 h-20 rounded-full border-4 border-primary text-primary hover:bg-primary/10" onClick={() => handleSwipe('like')}>
                    <Heart className="w-10 h-10" />
                </Button>
            </div>
        </div>
        ) : (
            <Card className="text-center p-8">
                <CardTitle className="font-headline text-2xl">All Done!</CardTitle>
                <CardDescription className="mt-2">You've reviewed all your current matches. Check back later for new opportunities!</CardDescription>
            </Card>
        )}
    </>
  );
}
