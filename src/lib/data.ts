

export const disabilityTypes = [
  "Visual",
  "Hearing",
  "Mobility",
  "Cognitive",
  "Speech",
  "Invisible Disability",
  "Other"
];

export const educationLevels = [
    "No formal education",
    "High School or equivalent",
    "Some College, no degree",
    "Associate's Degree",
    "Bachelor's Degree",
    "Master's Degree",
    "Doctorate or professional degree"
];

export interface Job {
  id: string;
  title: string;
  company: string;
  description: string;
  requiredSkills: string[];
  disabilitySupport: number;
  accessibilityFeatures: string;
}

export interface UserProfile {
    disabilityType: string;
    severity: number;
    education: string;
    jobTitle: string;
    jobRegion: string;
    distance: number;
    skills: string[];
    pwdCertificate: string;
    aadhaarCard: string;
}


// Mock job data for matching
export const mockJobs: Job[] = [
  {
    id: 'job1',
    title: 'Software Engineer',
    company: 'Tech Innovators Inc.',
    description: 'We are seeking a talented Software Engineer to join our dynamic team. Responsibilities include designing, developing, and maintaining software applications. The ideal candidate will have strong problem-solving skills and experience with modern programming languages. Tech Innovators is an equal opportunity employer and provides various accessibility tools.',
    requiredSkills: ['JavaScript', 'React', 'Node.js', 'Software Design', 'Problem Solving'],
    disabilitySupport: 80, // %
    accessibilityFeatures: 'Screen readers, ergonomic workstations, flexible work hours.',
  },
  {
    id: 'job2',
    title: 'High School Teacher',
    company: 'Springfield High',
    description: 'Seeking a passionate and dedicated High School Teacher to educate students in a supportive and inclusive environment. The ideal candidate will have a strong commitment to student success and creating an accessible classroom.',
    requiredSkills: ['Pedagogy', 'Classroom Management', 'Curriculum Development'],
    disabilitySupport: 90,
    accessibilityFeatures: 'Wheelchair-accessible classrooms, hearing loops, and specialized learning software available.',
  },
];
