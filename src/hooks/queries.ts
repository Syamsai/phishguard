import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { useAuthStore } from '@/stores/authStore';
import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  AnalysisResult,
  PaginatedResponse,
  Submission,
  DashboardStats,
  AdminDashboardStats,
  Quiz,
  QuizWithQuestions,
  QuizAttempt,
  LeaderboardEntry,
  User,
  DomainEntry,
  TrainingMaterial,
  AuditLogEntry,
} from '@/types';

// ─── Auth Hooks ──────────────────────────────────────────
export function useLogin() {
  const login = useAuthStore((s) => s.login);
  return useMutation({
    mutationFn: (data: LoginRequest) => api.post<AuthResponse>('/auth/login', data),
    onSuccess: (res) => login(res.user, res.accessToken),
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (data: RegisterRequest) => api.post<AuthResponse>('/auth/register', data),
  });
}

export function useCurrentUser() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => api.get<User>('/auth/me'),
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
  });
}

// ─── Analysis Hooks ──────────────────────────────────────
export function useAnalyzeUrl() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (url: string) => api.post<AnalysisResult>('/analysis/url', { url }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['submissions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useSubmissionHistory(page = 1, limit = 10) {
  return useQuery({
    queryKey: ['submissions', 'history', page, limit],
    queryFn: () => api.get<PaginatedResponse<Submission>>(`/analysis/history?page=${page}&limit=${limit}`),
  });
}

export function useSubmissionDetail(id: string) {
  return useQuery({
    queryKey: ['submissions', id],
    queryFn: () => api.get<Submission>(`/analysis/history/${id}`),
    enabled: !!id,
  });
}

// ─── Dashboard Hooks ─────────────────────────────────────
export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get<DashboardStats>('/dashboard'),
  });
}

export function useAdminDashboard() {
  return useQuery({
    queryKey: ['admin', 'analytics'],
    queryFn: () => api.get<AdminDashboardStats>('/admin/analytics'),
  });
}

// ─── Quiz Hooks ──────────────────────────────────────────
export function useQuizzes() {
  return useQuery({
    queryKey: ['quizzes'],
    queryFn: () => api.get<Quiz[]>('/quizzes'),
  });
}

export function useQuiz(id: string) {
  return useQuery({
    queryKey: ['quizzes', id],
    queryFn: () => api.get<QuizWithQuestions>(`/quizzes/${id}`),
    enabled: !!id,
  });
}

export function useSubmitQuizAttempt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ quizId, answers }: { quizId: string; answers: number[] }) =>
      api.post<QuizAttempt>(`/quizzes/${quizId}/attempt`, { answers }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quizzes'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
    },
  });
}

export function useLeaderboard() {
  return useQuery({
    queryKey: ['leaderboard'],
    queryFn: () => api.get<LeaderboardEntry[]>('/quizzes/leaderboard'),
  });
}

// ─── Admin Hooks ─────────────────────────────────────────
export function useAdminUsers() {
  return useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () => api.get<User[]>('/admin/users'),
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; role?: string; isApproved?: boolean }) =>
      api.patch<User>(`/admin/users/${id}`, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'users'] }),
  });
}

export function useAdminSubmissions(page = 1, limit = 10) {
  return useQuery({
    queryKey: ['admin', 'submissions', page, limit],
    queryFn: () => api.get<PaginatedResponse<Submission>>(`/admin/submissions?page=${page}&limit=${limit}`),
  });
}

export function useDomainList() {
  return useQuery({
    queryKey: ['admin', 'domains'],
    queryFn: () => api.get<DomainEntry[]>('/admin/domains'),
  });
}

export function useAddDomain() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { domain: string; type: 'WHITELIST' | 'BLACKLIST' }) =>
      api.post<DomainEntry>('/admin/domains', data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'domains'] }),
  });
}

export function useDeleteDomain() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/admin/domains/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'domains'] }),
  });
}

export function useTrainingMaterials() {
  return useQuery({
    queryKey: ['materials'],
    queryFn: () => api.get<TrainingMaterial[]>('/admin/materials'),
  });
}

export function useAuditLog() {
  return useQuery({
    queryKey: ['admin', 'audit'],
    queryFn: () => api.get<AuditLogEntry[]>('/admin/audit'),
  });
}

export function useCreateQuiz() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { title: string; description: string; difficulty: string }) =>
      api.post<Quiz>('/admin/quizzes', data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['quizzes'] }),
  });
}

export function useDeleteQuiz() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/admin/quizzes/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['quizzes'] }),
  });
}
