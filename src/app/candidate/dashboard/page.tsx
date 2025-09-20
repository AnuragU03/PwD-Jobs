
'use client';

import { Briefcase, School, Gift } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import JobsPage from "@/app/jobs/page";
import SkillingPage from "../skilling/page";
import IncentivesPage from "../incentives/page";


export default function CandidateDashboardPage() {
    return (
        <main className="flex-1">
            <div className="container mx-auto py-8 px-4 md:px-6">
                <Tabs defaultValue="matches">
                    <TabsList className="grid w-full grid-cols-3 max-w-2xl mx-auto bg-card">
                        <TabsTrigger value="matches"><Briefcase className="mr-2 h-4 w-4" /> Job Matches</TabsTrigger>
                        <TabsTrigger value="skilling"><School className="mr-2 h-4 w-4" /> Skill Up</TabsTrigger>
                        <TabsTrigger value="incentives"><Gift className="mr-2 h-4 w-4" /> Incentives</TabsTrigger>
                    </TabsList>

                    <TabsContent value="matches" className="mt-6">
                        <JobsPage />
                    </TabsContent>

                    <TabsContent value="skilling" className="mt-6">
                        <SkillingPage />
                    </TabsContent>

                    <TabsContent value="incentives" className="mt-6">
                        <IncentivesPage />
                    </TabsContent>
                </Tabs>
            </div>
        </main>
    )
}
