
'use client';

import type { MatchData } from '@/app/jobs/page';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Award, Briefcase, FileText, Sparkles, Heart, X } from 'lucide-react';
import { AudioPlayer } from './audio-player';
import { useLanguage } from '@/context/language-context';

interface JobCardProps {
  match: MatchData;
}

export function JobCard({ match }: JobCardProps) {
  const { language } = useLanguage();
  const matchPercentage = Math.round(match.matchScore * 100);

  return (
    <Card className="flex flex-col h-[60vh] max-h-[700px]">
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle className="font-headline text-2xl">
                    {match.title}
                </CardTitle>
                <CardDescription className="flex items-center gap-2 pt-1">
                    <Briefcase className="w-4 h-4"/>
                    {match.company}
                </CardDescription>
            </div>
            <Badge variant={matchPercentage > 80 ? 'default' : 'secondary'} className="text-sm">
                {matchPercentage}% Match
            </Badge>
        </div>
        <Progress value={matchPercentage} className="w-full mt-4" />
      </CardHeader>
      <CardContent className="flex-grow overflow-y-auto">
        <Accordion type="single" collapsible className="w-full" defaultValue="description">
            <AccordionItem value="description">
                <AccordionTrigger className="font-semibold">
                    <FileText className="mr-2 h-4 w-4"/>Job Description
                </AccordionTrigger>
                <AccordionContent className="prose prose-sm max-w-none text-muted-foreground">
                    <AudioPlayer text={match.translatedJobDescription} language={language} />
                    {match.translatedJobDescription}
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="reasons">
                <AccordionTrigger className="font-semibold">
                    <Sparkles className="mr-2 h-4 w-4 text-primary"/>Why it's a match
                </AccordionTrigger>
                <AccordionContent className="prose prose-sm max-w-none text-muted-foreground">
                    <AudioPlayer text={match.reasons} language={language} />
                    {match.reasons}
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="accessibility">
                <AccordionTrigger className="font-semibold">
                    <Award className="mr-2 h-4 w-4"/>Accessibility Support
                </AccordionTrigger>
                <AccordionContent className="prose prose-sm max-w-none text-muted-foreground">
                    <AudioPlayer text={match.accessibilityFeatures} language={language} />
                    {match.accessibilityFeatures}
                </AccordionContent>
            </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}
