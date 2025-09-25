export interface AnalysisResult {
  fitScore: number;
  jdSkills: string[];
  cvSkills: string[];
  matchedSkills: string[];
  missingSkills: string[];
  suggestions: {
    textToHighlight: string;
    suggestion: string;
  }[];
}

export interface LinkedInProfile {
  name: string;
  title: string;
  skills: string[];
  profileUrl?: string;
}

export interface InterviewQuestion {
  question: string;
  answer: string;
}

export interface EmployerAnalysisResult {
  companyOverview: string;
  culturalFit: string;
  interviewQuestions: InterviewQuestion[];
  linkedinProfiles: LinkedInProfile[];
  answersToSelectedQuestions: InterviewQuestion[];
}

// History entry for saved CV analyses
export interface AnalysisHistoryItem {
  id: string;
  createdAt: number;
  employerName: string;
  jobDescription: string;
  cvFileName?: string | null;
  cvText?: string | null;
  cvFileId?: string | null;
  fitScore: number;
  analysisResult: AnalysisResult;
}
