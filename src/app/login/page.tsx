'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { User, Building, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Suspense } from 'react';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  
  const isRegister = searchParams.get('register') === 'true';

  const handleAction = (userType: 'candidate' | 'employer') => {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn') === 'true';
    const storedUserType = sessionStorage.getItem('user_type');
    const hasProfile = sessionStorage.getItem(userType === 'candidate' ? 'userProfile' : 'employerProfile');

    if (isRegister) {
      // Always go to onboarding if registering
      router.push(`/${userType}/onboarding`);
      return;
    }

    // Handle Login
    if (isLoggedIn && storedUserType === userType && hasProfile) {
      toast({
        title: `Welcome back!`,
        description: `Redirecting to your ${userType} dashboard.`,
      });
      router.push(`/${userType}/dashboard`);
    } else {
      toast({
        title: isRegister ? `Let's get you set up.` : `No profile found.`,
        description: isRegister ? 'Please complete the registration process.' : `Let's get you set up first.`,
      });
      router.push(`/${userType}/onboarding`);
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl mx-auto">
        <Card className="text-center">
             <CardHeader>
                <CardTitle className="font-headline text-3xl text-primary">
                  {isRegister ? 'Register as...' : 'Welcome Back!'}
                </CardTitle>
                <CardDescription className="text-lg">
                  Please select your role to continue.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-8 pt-6">
                <div className="flex flex-col items-center justify-center p-6 border rounded-lg hover:bg-muted/50 transition-colors">
                    <User className="w-16 h-16 text-primary mb-4" />
                    <h3 className="font-headline text-2xl mb-2">Candidate</h3>
                    <p className="text-muted-foreground mb-6">Find your next career opportunity.</p>
                    <Button onClick={() => handleAction('candidate')} className="w-full">
                        {isRegister ? 'Register as Candidate' : 'Candidate Login'} <ArrowRight className="ml-2" />
                    </Button>
                </div>
                 <div className="flex flex-col items-center justify-center p-6 border rounded-lg hover:bg-muted/50 transition-colors">
                    <Building className="w-16 h-16 text-accent mb-4" />
                    <h3 className="font-headline text-2xl mb-2">Employer</h3>
                    <p className="text-muted-foreground mb-6">Discover exceptional talent.</p>
                    <Button onClick={() => handleAction('employer')} variant="secondary" className="w-full">
                        {isRegister ? 'Register as Employer' : 'Employer Login'} <ArrowRight className="ml-2" />
                    </Button>
                </div>
            </CardContent>
        </Card>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}