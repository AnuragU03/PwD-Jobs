
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Building, Lock } from 'lucide-react';

export default function EmployerOnboardingPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [companyName, setCompanyName] = useState('');
    const [email, setEmail] = useState('');

    const handleCreateProfile = () => {
        if (!companyName || !email) {
            toast({
                variant: "destructive",
                title: "Missing Information",
                description: "Please enter your company name and email.",
            });
            return;
        }

        // Simulate creating a profile and logging in
        sessionStorage.setItem('employerProfile', JSON.stringify({ companyName, email }));
        sessionStorage.setItem('user_type', 'employer');
        sessionStorage.setItem('isLoggedIn', 'true');

        toast({
            title: "Employer Profile Created",
            description: `Welcome, ${companyName}!`,
        });

        router.push('/employer/dashboard');
    }

    return (
        <main className="flex-1 flex items-center justify-center p-4">
            <div className="w-full max-w-4xl mx-auto">
                <Card className="grid md:grid-cols-2 overflow-hidden">
                    <div className="hidden md:flex flex-col items-center justify-center bg-accent/20 p-8 text-center">
                         <Lock className="w-32 h-32 text-accent" />
                         <h2 className="mt-6 text-3xl font-bold text-accent font-headline">
                             Secure Employer Portal
                         </h2>
                         <p className="mt-2 text-muted-foreground">
                             Join a trusted network of inclusive companies. Your data and job postings are always secure.
                         </p>
                    </div>
                    <div className="flex flex-col justify-center">
                        <CardHeader className="text-center md:text-left">
                            <div className="flex items-center justify-center md:justify-start gap-4 mb-2">
                                <Building className="w-8 h-8 text-primary"/>
                                <CardTitle className="font-headline text-3xl">Employer Onboarding</CardTitle>
                            </div>
                            <CardDescription>
                                Create your profile to post jobs and find talent.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="company-name">Company Name</Label>
                                <Input 
                                    id="company-name" 
                                    placeholder="Your company's name" 
                                    value={companyName}
                                    onChange={(e) => setCompanyName(e.target.value)}
                                />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="email">Work Email</Label>
                                <Input 
                                    id="email" 
                                    type="email"
                                    placeholder="you@company.com" 
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button onClick={handleCreateProfile} className="w-full">Create Profile & Go to Dashboard</Button>
                        </CardFooter>
                    </div>
                </Card>
            </div>
        </main>
    )
}
