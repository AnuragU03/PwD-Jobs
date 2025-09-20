'use client';

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Building, Landmark } from "lucide-react";
import { AudioPlayer } from "@/components/audio-player";
import { useLanguage } from "@/context/language-context";

const governmentSchemes = [
  {
    name: "Pradhan Mantri Kaushal Vikas Yojana (PMKVY)",
    description: "Skill development program with certification and monetary rewards",
    amount: "₹8,000 - ₹15,000",
    eligibility: "All persons with disabilities aged 15-45",
    link: "https://www.pmkvyofficial.org/",
    type: "Training & Certification"
  },
  {
    name: "Deendayal Disabled Rehabilitation Scheme (DDRS)",
    description: "Financial assistance for rehabilitation of persons with disabilities",
    amount: "Up to ₹50 lakhs per project",
    eligibility: "NGOs and organizations working for PWD",
    link: "https://disabilityaffairs.gov.in/content/page/deendayal-disabled-rehabilitation-scheme.php",
    type: "Rehabilitation"
  },
  {
    name: "Scheme for Implementation of PWD Act",
    description: "Employment opportunities in government sector with 4% reservation",
    amount: "Government salary as per grade",
    eligibility: "Persons with 40% or more disability",
    link: "https://disabilityaffairs.gov.in/content/page/scheme-for-implementation-of-pwd-act.php",
    type: "Employment"
  },
  {
    name: "National Handicapped Finance Development Corporation (NHFDC)",
    description: "Loans for self-employment and skill development",
    amount: "Up to ₹25 lakhs at 4% interest",
    eligibility: "Persons with disabilities with family income < ₹3 lakhs",
    link: "https://nhfdc.nic.in/",
    type: "Financial Aid"
  }
];

const privateSchemes = [
  {
    name: "Microsoft LEAP Program",
    description: "Technology training and employment for people with disabilities",
    amount: "Full salary + benefits",
    eligibility: "Tech skills and disability certification",
    link: "https://www.microsoft.com/en-us/diversity/inside-microsoft/cross-disability/leap",
    type: "Tech Employment"
  },
  {
    name: "Accenture Persons with Disabilities Program",
    description: "Inclusive hiring and career development programs",
    amount: "Competitive salary package",
    eligibility: "Various skill levels and disabilities",
    link: "https://www.accenture.com/us-en/about/inclusion-diversity/disability-inclusion",
    type: "Corporate Program"
  },
  {
    name: "Enable India Foundation",
    description: "Skill training and job placement services",
    amount: "Free training + job placement",
    eligibility: "All persons with disabilities",
    link: "https://www.enableindia.org/",
    type: "NGO Program"
  }
];

export default function IncentivesPage() {
  const { language } = useLanguage();

  const handleLinkClick = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-primary mb-2">
          Government & Private Incentives
          <AudioPlayer text="Government and Private Incentives" language={language} />
        </h1>
        <p className="text-muted-foreground">
          Explore schemes and programs designed to support your career growth
        </p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Landmark className="h-6 w-6 text-blue-600" />
              Government Schemes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {governmentSchemes.map((scheme, index) => (
                <Card key={index} className="border-l-4 border-l-blue-500">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-lg">{scheme.name}</h3>
                      <Badge variant="secondary">{scheme.type}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{scheme.description}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-3 text-sm">
                      <div><strong>Amount:</strong> {scheme.amount}</div>
                      <div><strong>Eligibility:</strong> {scheme.eligibility}</div>
                    </div>
                    <Button 
                      onClick={() => handleLinkClick(scheme.link)}
                      className="w-full"
                      variant="outline"
                    >
                      Apply Now <ExternalLink className="ml-2 h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-6 w-6 text-green-600" />
              Private Sector Programs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {privateSchemes.map((scheme, index) => (
                <Card key={index} className="border-l-4 border-l-green-500">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-lg">{scheme.name}</h3>
                      <Badge variant="secondary">{scheme.type}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{scheme.description}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-3 text-sm">
                      <div><strong>Benefits:</strong> {scheme.amount}</div>
                      <div><strong>Eligibility:</strong> {scheme.eligibility}</div>
                    </div>
                    <Button 
                      onClick={() => handleLinkClick(scheme.link)}
                      className="w-full"
                      variant="outline"
                    >
                      Learn More <ExternalLink className="ml-2 h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}