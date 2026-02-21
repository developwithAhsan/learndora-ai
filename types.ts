export interface User {
  id: string;
  email: string;
  name: string;
  plan: 'Free' | 'Pro';
  storageUsed: number;
  isVerified: boolean;
  avatarUrl?: string;
  provider?: 'email' | 'google' | 'github';
  createdAt: string;
  settings?: {
    theme: 'dark' | 'light' | 'system';
    modelPreference: 'flash' | 'pro';
    fontSize: 'small' | 'medium' | 'large';
    notifications: boolean;
    customApiKey?: string;
  }
}

export interface AuthSession {
  token: string;
  user: User;
}

export interface PDFDocument {
  id: string;
  userId: string;
  name: string;
  size: number;
  uploadDate: string;
  extractedText: string;
  blob?: Blob;
}

export interface ChapterNotes {
  chapterTitle: string;
  summary: string[];
  detailedNotes: string;
  keyConcepts: string[];
  revisionPoints: string[];
  examTopics: string[];
}

export interface BookNotes {
  id: string;
  userId: string;
  docId: string;
  bookTitle: string;
  chapters: ChapterNotes[];
  generatedDate: string;
}

export interface SolvedProblem {
  id: string;
  userId: string;
  subject: 'Mathematics' | 'Physics' | 'Chemistry' | 'Biology' | 'Other';
  extractedText: string;
  givenData: string;
  solution: string;
  steps: string[];
  finalAnswer: string;
  timestamp: string;
  imageUrl: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}