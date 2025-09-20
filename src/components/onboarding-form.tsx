
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Loader2, ArrowLeft, ArrowRight, Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { disabilityTypes, educationLevels, type UserProfile } from '@/lib/data';
import { curateSkills } from '@/ai/flows/skill-curator';
import { AudioPlayer } from './audio-player';
import { VoiceSelect } from './voice-select';
import { VoiceInput } from './voice-input';
import { useLanguage } from '@/context/language-context';

const formSchema = z.object({
  disabilityType: z.string().min(1, "Please select a disability type."),
  severity: z.array(z.number()).min(1).max(100),
  education: z.string().min(1, "Please select your education level."),
  jobTitle: z.string().min(2, "Please enter a desired job title."),
  jobRegion: z.string().min(2, "Please enter your desired job region."),
  distance: z.array(z.number()).min(1).max(100),
  skills: z.array(z.string()).min(1, 'Please select at least one skill.'),
  pwdCertificate: z.string().min(1, "Please upload PWD certificate."),
  aadhaarCard: z.string().min(1, "Please upload Aadhaar card."),
});

type OnboardingFormValues = z.infer<typeof formSchema>;

export function OnboardingForm() {
  const [step, setStep] = useState(1);
  const [currentField, setCurrentField] = useState(0);
  const [curatedSkills, setCuratedSkills] = useState<string[]>([]);
  const [loadingSkills, setLoadingSkills] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { language } = useLanguage();

  const moveToNextField = () => {
    setCurrentField(prev => prev + 1);
  };

  const form = useForm<OnboardingFormValues>({
    resolver: zodResolver(formSchema.partial()),
    defaultValues: {
      disabilityType: '',
      severity: [50],
      education: '',
      jobTitle: '',
      jobRegion: '',
      distance: [10],
      skills: [],
      pwdCertificate: '',
      aadhaarCard: '',
    },
  });

  const handleNextStep = async () => {
    let fieldsToValidate: (keyof OnboardingFormValues)[] = [];
    if (step === 1) fieldsToValidate = ['disabilityType', 'severity'];
    if (step === 2) fieldsToValidate = ['education', 'jobTitle', 'jobRegion', 'distance'];
    if (step === 3) fieldsToValidate = ['pwdCertificate', 'aadhaarCard'];

    const isValid = await form.trigger(fieldsToValidate);
    if (isValid) {
      if (step === 2) {
        setStep(s => s + 1);
      } else if (step === 3) {
        handleCurateSkills();
        setStep(s => s + 1);
      } else {
        setStep(s => s + 1);
      }
    }
  };

  const handlePrevStep = () => {
    setStep(s => s - 1);
  };

  const handleCurateSkills = async () => {
    setLoadingSkills(true);
    const { jobTitle } = form.getValues();
    try {
      const result = await curateSkills({
        jobTitle: jobTitle!,
        profileInformation: `Education: ${form.getValues('education')}`,
      });
      setCuratedSkills(result.skills);
      form.setValue('skills', result.skills); // Pre-select all curated skills
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Skill Curation Failed",
        description: "Could not generate skills. Please try again.",
      });
    } finally {
      setLoadingSkills(false);
    }
  };

  const toggleSkill = (skill: string) => {
    const currentSkills = form.getValues('skills') || [];
    const newSkills = currentSkills.includes(skill)
      ? currentSkills.filter(s => s !== skill)
      : [...currentSkills, skill];
    form.setValue('skills', newSkills, { shouldValidate: true });
  };
  
  const onSubmit = (data: OnboardingFormValues) => {
    // Construct the user profile from the form data
    const userProfile: UserProfile = {
        disabilityType: data.disabilityType!,
        severity: data.severity![0],
        education: data.education!,
        jobTitle: data.jobTitle!,
        jobRegion: data.jobRegion!,
        distance: data.distance![0],
        skills: data.skills!,
        pwdCertificate: data.pwdCertificate!,
        aadhaarCard: data.aadhaarCard!
    };

    // Save to sessionStorage
    sessionStorage.setItem('userProfile', JSON.stringify(userProfile));
    
    // In a real app, you'd also create a user account and save to a database.
    sessionStorage.setItem('user_type', 'candidate');
    sessionStorage.setItem('isLoggedIn', 'true');

    toast({
      title: "Profile Created!",
      description: "We're now finding the best jobs for you.",
    });
    router.push('/candidate/dashboard');
  };
  
  const stepVariants = {
    hidden: { opacity: 0, x: 50 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -50 },
  };

  const StepCard = ({ title, description, children }: { title: string, description: string, children: React.ReactNode }) => (
    <Card className="border-0 shadow-none">
        <CardHeader>
            <CardTitle className="font-headline">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            {children}
        </CardContent>
    </Card>
  )

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 overflow-hidden relative min-h-[450px]">
        <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="step1" variants={stepVariants} initial="hidden" animate="visible" exit="exit" className="absolute w-full">
            <StepCard title="Step 1: Your Accessibility Needs" description="This helps us find employers who can support you best.">
                <FormField
                  control={form.control}
                  name="disabilityType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Primary Disability Type
                        <AudioPlayer text="Primary Disability Type" language={language} />
                      </FormLabel>
                      <FormControl>
                        <VoiceSelect
                          options={disabilityTypes}
                          placeholder="Select a type"
                          value={field.value}
                          onValueChange={field.onChange}
                          onComplete={moveToNextField}
                          autoListen={currentField === 0}
                          listenTime={10000}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="severity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Severity / Support Needed ({field.value?.[0]}%)
                        <AudioPlayer text={`Severity or Support Needed: ${field.value?.[0]} percent`} language={language} />
                      </FormLabel>
                       <FormControl>
                        <Slider
                          defaultValue={[50]}
                          max={100}
                          step={1}
                          onValueChange={field.onChange}
                          className="py-2"
                        />
                      </FormControl>
                      <FormDescription>
                        0% means minimal support, 100% means significant support is required.
                        <AudioPlayer text="0% means minimal support, 100% means significant support is required." language={language} />
                      </FormDescription>
                    </FormItem>
                  )}
                />
              </StepCard>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="step2" variants={stepVariants} initial="hidden" animate="visible" exit="exit" className="absolute w-full">
            <StepCard title="Step 2: Your Professional Background" description="Tell us about your qualifications and what you're looking for.">
                <FormField
                  control={form.control}
                  name="education"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Highest Level of Education
                        <AudioPlayer text="Highest Level of Education" language={language} />
                      </FormLabel>
                      <FormControl>
                        <VoiceSelect
                          options={educationLevels}
                          placeholder="Select education level"
                          value={field.value}
                          onValueChange={field.onChange}
                          onComplete={moveToNextField}
                          autoListen={currentField === 2}
                          listenTime={10000}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="jobTitle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Desired Job Title
                        <AudioPlayer text="Desired Job Title" language={language} />
                        </FormLabel>
                      <FormControl>
                        <VoiceInput
                          placeholder="e.g., Software Engineer, Graphic Designer"
                          value={field.value}
                          onChange={field.onChange}
                          onComplete={moveToNextField}
                          autoListen={currentField === 3}
                          listenTime={10000}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="jobRegion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Desired Job Region
                        <AudioPlayer text="Desired Job Region" language={language} />
                      </FormLabel>
                      <FormControl>
                        <VoiceInput
                          placeholder="e.g., San Francisco, CA or Remote"
                          value={field.value}
                          onChange={field.onChange}
                          onComplete={moveToNextField}
                          autoListen={currentField === 4}
                          listenTime={10000}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="distance"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Max Distance for Commute ({field.value?.[0]} miles)
                        <AudioPlayer text={`Maximum distance for commute: ${field.value?.[0]} miles`} language={language} />
                      </FormLabel>
                       <FormControl>
                        <Slider
                          defaultValue={[10]}
                          max={100}
                          step={1}
                          onValueChange={field.onChange}
                           className="py-2"
                        />
                      </FormControl>
                      <FormDescription>
                        How far you're willing to travel for a non-remote job.
                        <AudioPlayer text="How far you are willing to travel for a non-remote job." language={language} />
                        </FormDescription>
                    </FormItem>
                  )}
                />
              </StepCard>
           </motion.div>
        )}

        {step === 3 && (
           <motion.div key="step3" variants={stepVariants} initial="hidden" animate="visible" exit="exit" className="absolute w-full">
            <StepCard title="Step 3: Document Verification" description="Please upload your PWD certificate and Aadhaar card for verification.">
                <FormField
                  control={form.control}
                  name="pwdCertificate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        PWD Certificate
                        <AudioPlayer text="PWD Certificate" language={language} />
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              field.onChange(file.name);
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="aadhaarCard"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Aadhaar Card
                        <AudioPlayer text="Aadhaar Card" language={language} />
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              field.onChange(file.name);
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </StepCard>
          </motion.div>
        )}

        {step === 4 && (
           <motion.div key="step4" variants={stepVariants} initial="hidden" animate="visible" exit="exit" className="absolute w-full">
            <StepCard title="Step 4: Curated Skills" description="Our AI has suggested skills for your desired role. Select the ones that apply to you.">
                {loadingSkills ? (
                  <div className="flex items-center justify-center h-40">
                    <Loader2 className="mr-2 h-8 w-8 animate-spin text-primary" />
                    <span className="font-semibold">AI is curating your skills...</span>
                  </div>
                ) : (
                  <>
                    <FormField
                      control={form.control}
                      name="skills"
                      render={() => (
                        <FormItem>
                          <div className="flex flex-wrap gap-2">
                            {curatedSkills.map((skill) => (
                              <Badge
                                key={skill}
                                variant={form.getValues('skills')?.includes(skill) ? 'default' : 'secondary'}
                                onClick={() => toggleSkill(skill)}
                                className="cursor-pointer transition-all hover:scale-105 text-sm px-3 py-1"
                              >
                                {skill}
                              </Badge>
                            ))}
                          </div>
                          <FormMessage className="pt-2" />
                        </FormItem>
                      )}
                    />
                  </>
                )}
              </StepCard>
          </motion.div>
        )}
        </AnimatePresence>

        <div className="flex justify-between pt-4 absolute bottom-0 w-full">
          {step > 1 ? (
            <Button type="button" variant="outline" onClick={handlePrevStep}><ArrowLeft className="mr-2 h-4 w-4" /> Previous</Button>
          ) : <div></div>}
          
          {step < 4 ? (
            <Button type="button" onClick={handleNextStep}>Next <ArrowRight className="ml-2 h-4 w-4" /></Button>
          ) : (
            <Button type="submit" disabled={loadingSkills}>
              <Wand2 className="mr-2 h-4 w-4" />
              Create Profile & Find Matches
            </Button>
          )}
        </div>
      </form>
    </Form>
  );
}
