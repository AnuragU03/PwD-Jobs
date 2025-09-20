
'use client';

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Building2, Search, BookMarked, Save, Users } from "lucide-react";
import { AudioPlayer } from "@/components/audio-player";
import { useLanguage } from "@/context/language-context";
import { useToast } from "@/hooks/use-toast";
import type { Job } from '@/lib/data';
import CandidateMatches from '@/components/candidate-matches';

export default function EmployerDashboardPage() {
  const { language } = useLanguage();
  const { toast } = useToast();

  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [accessibilityFeatures, setAccessibilityFeatures] = useState('');
  const [disabilitySupport, setDisabilitySupport] = useState(false);

  useEffect(() => {
    // Pre-fill company name from sessionStorage if available
    const employerProfile = sessionStorage.getItem('employerProfile');
    if (employerProfile) {
      const { companyName } = JSON.parse(employerProfile);
      setCompanyName(companyName);
    }
  }, []);

  const handlePostJob = () => {
    if (!jobTitle || !companyName || !jobDescription) {
        toast({
            variant: "destructive",
            title: "Missing Information",
            description: "Please fill out the Job Title, Company Name, and Job Description.",
        });
        return;
    }

    const newJob: Job = {
        id: `job_${Date.now()}`,
        title: jobTitle,
        company: companyName,
        description: jobDescription,
        accessibilityFeatures: accessibilityFeatures,
        requiredSkills: [], // In a real app, you'd parse these from the description or have a separate input
        disabilitySupport: disabilitySupport ? 100 : 0,
    };

    const existingJobs: Job[] = JSON.parse(sessionStorage.getItem('postedJobs') || '[]');
    sessionStorage.setItem('postedJobs', JSON.stringify([...existingJobs, newJob]));

    toast({
        title: "Job Posted!",
        description: `Your job "${jobTitle}" has been posted successfully.`,
    });

    // Reset form fields except company name
    setJobTitle('');
    setJobDescription('');
    setAccessibilityFeatures('');
    setDisabilitySupport(false);
  };


  return (
    <main className="flex-1">
      <div className="container mx-auto py-8 px-4 md:px-6">
        <Tabs defaultValue="postJob" className="max-w-4xl mx-auto">
          <TabsList className="grid w-full grid-cols-4 bg-card">
            <TabsTrigger value="postJob"><Building2 className="mr-2 h-4 w-4" />Post a Job</TabsTrigger>
            <TabsTrigger value="candidateMatches"><Users className="mr-2 h-4 w-4" />Candidate Matches</TabsTrigger>
            <TabsTrigger value="incentives"><Search className="mr-2 h-4 w-4" />Incentive Finder</TabsTrigger>
            <TabsTrigger value="diary"><BookMarked className="mr-2 h-4 w-4" />Accessibility Diary</TabsTrigger>
          </TabsList>
          
          <TabsContent value="postJob" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline">
                    Create a Job Posting
                    <AudioPlayer text="Create a Job Posting" language={language} />
                </CardTitle>
                <CardDescription>
                    Describe the role and your company's accessibility features.
                    <AudioPlayer text="Describe the role and your company's accessibility features." language={language} />
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="job-title">
                            Job Title
                            <AudioPlayer text="Job Title" language={language} />
                        </Label>
                        <Input id="job-title" placeholder="e.g., Senior Product Manager" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="company-name">
                            Company Name
                            <AudioPlayer text="Company Name" language={language} />
                        </Label>
                        <Input id="company-name" placeholder="Your company's name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} disabled/>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="job-description">
                        Job Description
                        <AudioPlayer text="Job Description" language={language} />
                    </Label>
                    <Textarea id="job-description" placeholder="Describe the responsibilities, qualifications, and benefits." rows={6} value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="accessibility-features">
                        Accessibility Features
                        <AudioPlayer text="Accessibility Features" language={language} />
                    </Label>
                    <Textarea id="accessibility-features" placeholder="e.g., Screen readers, ergonomic workstations, flexible hours" rows={3} value={accessibilityFeatures} onChange={(e) => setAccessibilityFeatures(e.target.value)} />
                </div>
                <div className="flex items-center space-x-2 pt-2">
                    <Switch id="disability-support" checked={disabilitySupport} onCheckedChange={setDisabilitySupport} />
                    <Label htmlFor="disability-support">
                        We are actively looking to support candidates with disabilities.
                        <AudioPlayer text="We are actively looking to support candidates with disabilities." language={language} />
                    </Label>
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={handlePostJob}>Post Job</Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="candidateMatches" className="mt-6">
            <CandidateMatches />
          </TabsContent>

          <TabsContent value="incentives" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline">
                    Government Incentive Finder
                    <AudioPlayer text="Government Incentive Finder" language={language} />
                </CardTitle>
                <CardDescription>
                    Find incentives for hiring diverse talent in your area.
                    <AudioPlayer text="Find incentives for hiring diverse talent in your area." language={language} />
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="location">
                        Business Location
                        <AudioPlayer text="Business Location" language={language} />
                    </Label>
                    <Input id="location" placeholder="Enter your city and state, or ZIP code" />
                </div>
                <Button className="w-full md:w-auto"><Search className="mr-2 h-4 w-4" />Find Incentives</Button>
                 <div className="pt-4 space-y-2">
                    <h4 className="font-semibold">
                        Available Incentives (Examples):
                        <AudioPlayer text="Available Incentives (Examples):" language={language} />
                    </h4>
                    <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                        <li>Work Opportunity Tax Credit (WOTC)</li>
                        <li>Disabled Access Credit</li>
                        <li>State-level hiring grants for inclusive employers</li>
                    </ul>
                 </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="diary" className="mt-6">
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline">
                        Accessibility Diary
                        <AudioPlayer text="Accessibility Diary" language={language} />
                    </CardTitle>
                    <CardDescription>
                        Keep private notes on accessibility improvements, employee needs, or related thoughts.
                        <AudioPlayer text="Keep private notes on accessibility improvements, employee needs, or related thoughts." language={language} />
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Textarea placeholder="Today, we installed new automated door openers..." rows={10} />
                </CardContent>
                <CardFooter>
                    <Button><Save className="mr-2 h-4 w-4" />Save Entry</Button>
                </CardFooter>
             </Card>
          </TabsContent>

        </Tabs>
      </div>
    </main>
  );
}
