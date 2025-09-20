
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, Loader2, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/context/language-context';
import type { UserProfile } from '@/lib/data';
import { curateSkills } from '@/ai/flows/skill-curator';
import { getSkillDevelopmentPlan, type SkillDevelopmentOutput } from '@/ai/flows/skill-development';
import { AudioPlayer } from '@/components/audio-player';

export default function SkillingPage() {
  const { language } = useLanguage();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [suggestedSkills, setSuggestedSkills] = useState<string[]>([]);
  const [skillPlan, setSkillPlan] = useState<SkillDevelopmentOutput | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedProfile = sessionStorage.getItem('userProfile');
    if (storedProfile) {
      setUserProfile(JSON.parse(storedProfile));
    } else {
      setLoading(false);
    }
  }, []);

  const handleGetSkillSuggestions = async () => {
    if (!userProfile) return;
    setLoading(true);
    try {
      const result = await getSkillDevelopmentPlan({
        currentSkills: userProfile.skills,
        jobTitle: userProfile.jobTitle,
        location: userProfile.jobRegion,
        disabilityType: userProfile.disabilityType,
      });
      setSkillPlan(result);
      setSuggestedSkills(result.skillGaps);
    } catch (error) {
      console.error("Failed to get skill suggestions:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userProfile) {
      handleGetSkillSuggestions();
    }
  }, [userProfile]);

  if (loading) {
     return (
        <Card>
            <CardHeader>
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-6 w-full mt-2" />
            </CardHeader>
            <CardContent>
                <div className="flex items-center justify-center h-40">
                    <Loader2 className="mr-2 h-8 w-8 animate-spin text-primary" />
                    <span className="font-semibold">Finding skill gaps...</span>
                </div>
            </CardContent>
        </Card>
     )
  }

  if (!userProfile) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Profile Not Found</CardTitle>
          <CardDescription>Please create a profile to get skill suggestions.</CardDescription>
        </CardHeader>
        <CardFooter>
            <Link href="/candidate/onboarding" passHref>
                <Button>
                    Create Profile <ArrowRight className="ml-2"/>
                </Button>
            </Link>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-3xl text-primary">
          Skill Up for Your Career
          <AudioPlayer text="Skill Up for Your Career" language={language} />
        </CardTitle>
        <CardDescription className="text-lg">
          Based on your desired role of <span className="font-semibold text-accent">{userProfile.jobTitle}</span>, here are some AI-powered skill suggestions to make your profile even stronger.
          <AudioPlayer text={`Based on your desired role of ${userProfile.jobTitle}, here are some AI-powered skill suggestions to make your profile even stronger.`} language={language} />
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold flex items-center">
                  <Lightbulb className="mr-2 h-6 w-6 text-yellow-400" />
                  Recommended Skills
              </h3>
              <Button variant="outline" onClick={handleGetSkillSuggestions} disabled={loading}>
                  <Loader2 className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : 'hidden'}`} />
                  Refresh Suggestions
              </Button>
          </div>
          {skillPlan ? (
            <div className="space-y-6">
              <div className="grid gap-4">
                {skillPlan.learningPath.map((item, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold">{item.skill}</h4>
                      <Badge variant={item.priority === 'High' ? 'destructive' : item.priority === 'Medium' ? 'default' : 'secondary'}>
                        {item.priority} Priority
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">{item.description}</p>
                    <p className="text-xs text-accent">⏱️ {item.timeToLearn}</p>
                  </div>
                ))}
              </div>
              
              <div className="mt-8">
                <h3 className="text-xl font-semibold mb-4">🏢 Nearby Rehabilitation Centers</h3>
                <div className="grid gap-4">
                  {skillPlan.rehabilitationCenters.map((center, index) => (
                    <Card key={index}>
                      <CardContent className="p-4">
                        <h4 className="font-semibold text-lg">{center.name}</h4>
                        <p className="text-sm text-muted-foreground mb-2">📍 {center.location}</p>
                        <p className="text-sm mb-2">🎯 {center.specialization}</p>
                        <div className="flex flex-wrap gap-1 mb-2">
                          {center.programs.map((program, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">{program}</Badge>
                          ))}
                        </div>
                        <p className="text-xs text-accent">📞 {center.contact}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground">No skill development plan available.</p>
          )}
          <div className="mt-6 pt-4 border-t">
              <h3 className="text-lg font-semibold">Your Current Skills</h3>
                <div className="flex flex-wrap gap-2 mt-2">
                  {userProfile.skills.map(skill => (
                      <Badge key={skill} variant="default" className="text-sm">
                          {skill}
                      </Badge>
                  ))}
              </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
