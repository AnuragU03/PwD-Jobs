
'use client';

import { OnboardingForm } from '@/components/onboarding-form';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { ShieldCheck } from 'lucide-react';

export default function OnboardingPage() {
  return (
    <main className="flex-1 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl mx-auto">
        <Card className="grid md:grid-cols-2 overflow-hidden shadow-lg">
          <div className="hidden md:flex flex-col items-center justify-center bg-primary/10 p-8 text-center">
            <ShieldCheck className="w-32 h-32 text-primary" />
            <h2 className="mt-6 text-3xl font-bold text-primary font-headline">
              Your Privacy Matters
            </h2>
            <p className="mt-2 text-muted-foreground">
              We are committed to keeping your personal information secure. Your data is used only to find the best job matches for you.
            </p>
          </div>
          <div className="flex flex-col justify-center p-4 sm:p-6">
             <CardHeader>
              <CardTitle className="font-headline text-3xl text-primary">Create Your Candidate Profile</CardTitle>
              <CardDescription className="text-lg">Let's build your profile to find the perfect job for you. Our AI assistant is here to help.</CardDescription>
            </CardHeader>
            <CardContent>
              <OnboardingForm />
            </CardContent>
          </div>
        </Card>
      </div>
      {/* The AI Assistant is now part of the flow, but could be brought back if needed */}
      {/* <AIAssistant /> */}
    </main>
  );
}
