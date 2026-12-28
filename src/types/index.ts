// ─── Enums ───────────────────────────────────────────────
export type Role = 'USER' | 'ADMIN';
export type RiskLabel = 'SAFE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type SubmissionType = 'URL' | 'SCREENSHOT';
export type DomainListType = 'WHITELIST' | 'BLACKLIST';
export type QuizDifficulty = 'EASY' | 'MEDIUM' | 'HARD';

// ─── Models ──────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  department?: string;
  isApproved: boolean;
  createdAt: string;
}

export interface Signal {
  type: string;
  description: string;
  severity: RiskLabel;
  score: number;
}

export interface Submission {
  id: string;
  userId: string;
  type: SubmissionType;
  inputUrl?: string;
  riskScore: number;
  riskLabel: RiskLabel;
  signals: Signal[];
  createdAt: string;
}

export interface AnalysisResult {
  riskScore: number;
  riskLabel: RiskLabel;
  signals: Signal[];
  submission: Submission;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  difficulty: QuizDifficulty;
  questionCount: number;
  createdBy: string;
  createdAt: string;
}

export interface Question {
  id: string;
  quizId: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  points: number;
}

export interface QuizWithQuestions extends Quiz {
  questions: Question[];
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  userId: string;
  score: number;
  totalPoints: number;
  passed: boolean;
  answers: number[];
  completedAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  userName: string;
  totalScore: number;
  quizzesCompleted: number;
}

export interface DomainEntry {
  id: string;
  domain: string;
  type: DomainListType;
  addedBy: string;
  createdAt: string;
}

export interface TrainingMaterial {
  id: string;
  title: string;
  filePath: string;
  uploadedBy: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  userId?: string;
  userName?: string;
  action: string;
  detail: string;
  ipAddress: string;
  createdAt: string;
}

export interface DashboardStats {
  totalSubmissions: number;
  avgRiskScore: number;
  quizzesCompleted: number;
  quizzesPassed: number;
  recentSubmissions: Submission[];
  riskOverTime: { date: string; score: number }[];
}

export interface AdminDashboardStats {
  totalUsers: number;
  totalSubmissions: number;
  avgRiskScore: number;
  submissionsByDay: { date: string; count: number }[];
  riskDistribution: Record<RiskLabel, number>;
  departmentScores: { department: string; avgScore: number; submissions: number }[];
}

// ─── Auth ────────────────────────────────────────────────
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  department?: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

// ─── API ─────────────────────────────────────────────────
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
}
