
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { ArrowRight, Building, User, Languages } from 'lucide-react';
import Link from 'next/link';
import { useLanguage } from '@/context/language-context';
import { motion, AnimatePresence } from 'framer-motion';

export default function Home() {
  const { isLanguageSelected, setLanguage, setLanguageSelected } = useLanguage();

  const selectLang = (lang: string) => {
    setLanguage(lang);
    setLanguageSelected(true);
  };

  return (
    <main className="flex-1">
      <div className="container mx-auto py-12 px-4 md:px-6 relative">
         <AnimatePresence>
          {!isLanguageSelected && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10 flex items-center justify-center"
            >
              <Card className="max-w-md text-center shadow-2xl">
                <CardHeader>
                  <CardTitle className="font-headline text-2xl flex items-center justify-center gap-2">
                    <Languages className="text-primary"/> Select Your Language
                  </CardTitle>
                  <CardDescription>Please choose your preferred language to continue.</CardDescription>
                </CardHeader>
                <CardContent className="flex justify-center gap-4">
                  <Button onClick={() => selectLang('en')}>English</Button>
                  <Button onClick={() => selectLang('hi')}>हिंदी (Hindi)</Button>
                  <Button onClick={() => selectLang('kn')}>ಕನ್ನಡ (Kannada)</Button>
                  <Button onClick={() => selectLang('mr')}>मराठी (Marathi)</Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>


        <div className="text-center">
            <h1 className="font-headline text-4xl md:text-5xl font-bold text-primary">
                Welcome to AccessMatch AI
            </h1>
            <p className="mt-4 text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
                Bridging the gap between talented individuals and inclusive employers. Find your perfect job or the ideal candidate with the power of AI.
            </p>
        </div>

        <div className="mt-12 max-w-4xl mx-auto grid md:grid-cols-2 gap-8">
            <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <User className="w-10 h-10 text-primary"/>
                        <div>
                            <CardTitle className="font-headline text-2xl">For Candidates</CardTitle>
                            <CardDescription>Find your next career opportunity.</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground mb-4">
                        Create your profile, get matched with accessible jobs, and access AI-powered tools to enhance your skills.
                    </p>
                    <Link href="/login?register=true" passHref>
                        <Button className="w-full">
                            Get Started <ArrowRight className="ml-2"/>
                        </Button>
                    </Link>
                </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
                 <CardHeader>
                    <div className="flex items-center gap-4">
                        <Building className="w-10 h-10 text-accent"/>
                        <div>
                            <CardTitle className="font-headline text-2xl">For Employers</CardTitle>
                            <CardDescription>Discover exceptional talent.</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground mb-4">
                        Post job openings, find government incentives, and connect with a diverse pool of skilled candidates.
                    </p>
                     <Link href="/login?register=true" passHref>
                        <Button variant="secondary" className="w-full">
                           Post a Job <ArrowRight className="ml-2"/>
                        </Button>
                    </Link>
                </CardContent>
            </Card>
        </div>
      </div>
    </main>
  );
}
