import { http, HttpResponse, delay } from 'msw';
import {
  users,
  submissions,
  quizzes,
  questions,
  quizAttempts,
  leaderboard,
  domainList,
  trainingMaterials,
  auditLogs,
} from './data';
import type {
  RiskLabel,
  Signal,
  Submission,
  AnalysisResult,
  QuizAttempt,
  DashboardStats,
  AdminDashboardStats,
  AuthResponse,
  PaginatedResponse,
} from '@/types';

const BASE = '/api/v1';

// Quick token simulation: token = `mock-jwt-${userId}`
function getUserIdFromToken(authHeader: string | null): string | null {
  if (!authHeader?.startsWith('Bearer mock-jwt-')) return null;
  return authHeader.replace('Bearer mock-jwt-', '');
}

function requireAuth(request: Request) {
  const uid = getUserIdFromToken(request.headers.get('Authorization'));
  if (!uid) return null;
  return users.find((u) => u.id === uid) ?? null;
}

function requireAdmin(request: Request) {
  const user = requireAuth(request);
  if (!user || user.role !== 'ADMIN') return null;
  return user;
}

// ─── Heuristic analysis engine (client-side simulation) ──
const SUSPICIOUS_TLDS = ['.xyz', '.top', '.buzz', '.tk', '.ml', '.ga', '.cf'];
const SHORTENERS = ['bit.ly', 't.co', 'tinyurl.com', 'goo.gl', 'is.gd', 'rb.gy'];
const BRANDS = ['google', 'paypal', 'amazon', 'microsoft', 'apple', 'facebook', 'netflix', 'bankofamerica', 'chase', 'wellsfargo'];

function levenshtein(a: string, b: string): number {
  const matrix: number[][] = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0]![j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      matrix[i]![j] =
        b[i - 1] === a[j - 1]
          ? matrix[i - 1]![j - 1]!
          : Math.min(matrix[i - 1]![j - 1]! + 1, matrix[i]![j - 1]! + 1, matrix[i - 1]![j]! + 1);
    }
  }
  return matrix[b.length]![a.length]!;
}

function analyzeUrl(urlStr: string): { score: number; label: RiskLabel; signals: Signal[] } {
  const signals: Signal[] = [];
  let url: URL;
  try {
    url = new URL(urlStr);
  } catch {
    return { score: 50, label: 'MEDIUM', signals: [{ type: 'invalid_url', description: 'Could not parse URL', severity: 'MEDIUM', score: 50 }] };
  }

  const hostname = url.hostname.toLowerCase();

  // Check whitelist
  const whitelisted = domainList.find((d) => d.type === 'WHITELIST' && hostname.endsWith(d.domain));
  if (whitelisted) return { score: 0, label: 'SAFE', signals: [] };

  // Check blacklist
  const blacklisted = domainList.find((d) => {
    if (d.type !== 'BLACKLIST') return false;
    const pattern = d.domain.replace('*.', '');
    return hostname === pattern || hostname.endsWith('.' + pattern);
  });
  if (blacklisted) {
    return {
      score: 100,
      label: 'CRITICAL',
      signals: [{ type: 'blacklisted', description: `Domain matches blacklist entry: ${blacklisted.domain}`, severity: 'CRITICAL', score: 100 }],
    };
  }

  // IP-based URL
  if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname) || hostname.startsWith('[')) {
    signals.push({ type: 'ip_url', description: 'URL uses raw IP address instead of domain name', severity: 'HIGH', score: 25 });
  }

  // Suspicious TLD
  const tld = '.' + hostname.split('.').pop();
  if (SUSPICIOUS_TLDS.includes(tld)) {
    signals.push({ type: 'suspicious_tld', description: `Uses ${tld} TLD commonly associated with phishing`, severity: 'LOW', score: 15 });
  }

  // URL shortener
  if (SHORTENERS.some((s) => hostname === s)) {
    signals.push({ type: 'url_shortener', description: `URL shortener detected (${hostname}) — hides real destination`, severity: 'MEDIUM', score: 20 });
  }

  // Excessive subdomains
  const parts = hostname.split('.');
  if (parts.length > 4) {
    signals.push({ type: 'excessive_subdomains', description: `URL has ${parts.length} subdomain levels — unusual depth`, severity: 'MEDIUM', score: 15 });
  }

  // Typosquatting
  const domainBase = parts.slice(-2, -1)[0] ?? '';
  for (const brand of BRANDS) {
    const dist = levenshtein(domainBase, brand);
    if (dist > 0 && dist <= 2) {
      signals.push({
        type: 'typosquatting',
        description: `Domain "${domainBase}" resembles "${brand}.com" (edit distance: ${dist})`,
        severity: 'HIGH',
        score: 30,
      });
      break;
    }
  }

  // Homoglyph (simplified: check for non-ASCII in hostname)
  if (/[^\x00-\x7F]/.test(hostname)) {
    signals.push({ type: 'homoglyph', description: 'Domain contains non-ASCII characters that may impersonate a legitimate site', severity: 'CRITICAL', score: 35 });
  }

  const totalScore = Math.min(100, signals.reduce((sum, s) => sum + s.score, 0));
  let label: RiskLabel = 'SAFE';
  if (totalScore > 80) label = 'CRITICAL';
  else if (totalScore > 60) label = 'HIGH';
  else if (totalScore > 40) label = 'MEDIUM';
  else if (totalScore > 20) label = 'LOW';

  return { score: totalScore, label, signals };
}

// Mutable stores for in-session state
const sessionSubmissions = [...submissions];
const sessionAttempts = [...quizAttempts];
let nextSubId = 11;
let nextAttemptId = 4;

export const handlers = [
  // ─── Auth ─────────────────────────────────────────
  http.post(`${BASE}/auth/login`, async ({ request }) => {
    await delay(400);
    const { email, password } = (await request.json()) as { email: string; password: string };
    const user = users.find((u) => u.email === email);
    if (!user || (email === 'admin@phishguard.io' && password !== 'admin1234') || (email !== 'admin@phishguard.io' && password !== 'password1234')) {
      return HttpResponse.json({ error: 'Unauthorized', message: 'Invalid email or password', statusCode: 401 }, { status: 401 });
    }
    if (!user.isApproved) {
      return HttpResponse.json({ error: 'Forbidden', message: 'Account pending admin approval', statusCode: 403 }, { status: 403 });
    }
    const res: AuthResponse = { accessToken: `mock-jwt-${user.id}`, user };
    return HttpResponse.json(res);
  }),

  http.post(`${BASE}/auth/register`, async ({ request }) => {
    await delay(400);
    const body = (await request.json()) as { email: string; password: string; name: string; department?: string };
    if (users.find((u) => u.email === body.email)) {
      return HttpResponse.json({ error: 'Conflict', message: 'Email already registered', statusCode: 409 }, { status: 409 });
    }
    const newUser = {
      id: `u${users.length + 1}`,
      email: body.email,
      name: body.name,
      role: 'USER' as const,
      department: body.department,
      isApproved: true,
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    return HttpResponse.json({ accessToken: `mock-jwt-${newUser.id}`, user: newUser }, { status: 201 });
  }),

  http.get(`${BASE}/auth/me`, async ({ request }) => {
    await delay(200);
    const user = requireAuth(request);
    if (!user) return HttpResponse.json({ error: 'Unauthorized', message: 'Invalid token', statusCode: 401 }, { status: 401 });
    return HttpResponse.json(user);
  }),

  // ─── Analysis ─────────────────────────────────────
  http.post(`${BASE}/analysis/url`, async ({ request }) => {
    await delay(800); // simulate analysis time
    const user = requireAuth(request);
    if (!user) return HttpResponse.json({ error: 'Unauthorized', message: 'Invalid token', statusCode: 401 }, { status: 401 });

    const { url } = (await request.json()) as { url: string };

    // SSRF guard
    try {
      const parsed = new URL(url);
      if (['127.0.0.1', 'localhost', '0.0.0.0'].includes(parsed.hostname) || parsed.hostname.startsWith('10.') || parsed.hostname.startsWith('192.168.') || parsed.hostname.startsWith('169.254.') || parsed.protocol === 'file:') {
        return HttpResponse.json({ error: 'Bad Request', message: 'URL targets internal network — blocked by SSRF guard', statusCode: 400 }, { status: 400 });
      }
    } catch {
      return HttpResponse.json({ error: 'Bad Request', message: 'Invalid URL format', statusCode: 400 }, { status: 400 });
    }

    const { score, label, signals } = analyzeUrl(url);
    const submission: Submission = {
      id: `s${nextSubId++}`,
      userId: user.id,
      type: 'URL',
      inputUrl: url,
      riskScore: score,
      riskLabel: label,
      signals,
      createdAt: new Date().toISOString(),
    };
    sessionSubmissions.unshift(submission);

    const result: AnalysisResult = { riskScore: score, riskLabel: label, signals, submission };
    return HttpResponse.json(result);
  }),

  http.get(`${BASE}/analysis/history`, async ({ request }) => {
    await delay(300);
    const user = requireAuth(request);
    if (!user) return HttpResponse.json({ error: 'Unauthorized', message: 'Invalid token', statusCode: 401 }, { status: 401 });

    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') ?? '1');
    const limit = parseInt(url.searchParams.get('limit') ?? '10');

    const userSubs = sessionSubmissions.filter((s) => s.userId === user.id);
    const start = (page - 1) * limit;
    const data = userSubs.slice(start, start + limit);

    const res: PaginatedResponse<Submission> = {
      data,
      total: userSubs.length,
      page,
      limit,
      totalPages: Math.ceil(userSubs.length / limit),
    };
    return HttpResponse.json(res);
  }),

  http.get(`${BASE}/analysis/history/:id`, async ({ request, params }) => {
    await delay(200);
    const user = requireAuth(request);
    if (!user) return HttpResponse.json({ error: 'Unauthorized', message: 'Invalid token', statusCode: 401 }, { status: 401 });
    const sub = sessionSubmissions.find((s) => s.id === params['id'] && s.userId === user.id);
    if (!sub) return HttpResponse.json({ error: 'Not Found', message: 'Submission not found', statusCode: 404 }, { status: 404 });
    return HttpResponse.json(sub);
  }),

  // ─── Dashboard ────────────────────────────────────
  http.get(`${BASE}/dashboard`, async ({ request }) => {
    await delay(300);
    const user = requireAuth(request);
    if (!user) return HttpResponse.json({ error: 'Unauthorized', message: 'Invalid token', statusCode: 401 }, { status: 401 });

    const userSubs = sessionSubmissions.filter((s) => s.userId === user.id);
    const userAttempts = sessionAttempts.filter((a) => a.userId === user.id);
    const avgScore = userSubs.length > 0 ? Math.round(userSubs.reduce((s, sub) => s + sub.riskScore, 0) / userSubs.length) : 0;

    const stats: DashboardStats = {
      totalSubmissions: userSubs.length,
      avgRiskScore: avgScore,
      quizzesCompleted: userAttempts.length,
      quizzesPassed: userAttempts.filter((a) => a.passed).length,
      recentSubmissions: userSubs.slice(0, 5),
      riskOverTime: userSubs.map((s) => ({ date: s.createdAt, score: s.riskScore })).reverse(),
    };
    return HttpResponse.json(stats);
  }),

  http.get(`${BASE}/admin/analytics`, async ({ request }) => {
    await delay(400);
    const admin = requireAdmin(request);
    if (!admin) return HttpResponse.json({ error: 'Forbidden', message: 'Admin access required', statusCode: 403 }, { status: 403 });

    const riskDist: Record<string, number> = { SAFE: 0, LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 };
    sessionSubmissions.forEach((s) => { riskDist[s.riskLabel] = (riskDist[s.riskLabel] ?? 0) + 1; });

    const dayMap = new Map<string, number>();
    sessionSubmissions.forEach((s) => {
      const day = s.createdAt.slice(0, 10);
      dayMap.set(day, (dayMap.get(day) ?? 0) + 1);
    });

    const deptMap = new Map<string, { total: number; count: number }>();
    sessionSubmissions.forEach((s) => {
      const user = users.find((u) => u.id === s.userId);
      const dept = user?.department ?? 'Unknown';
      const entry = deptMap.get(dept) ?? { total: 0, count: 0 };
      entry.total += s.riskScore;
      entry.count += 1;
      deptMap.set(dept, entry);
    });

    const stats: AdminDashboardStats = {
      totalUsers: users.length,
      totalSubmissions: sessionSubmissions.length,
      avgRiskScore: sessionSubmissions.length > 0 ? Math.round(sessionSubmissions.reduce((s, sub) => s + sub.riskScore, 0) / sessionSubmissions.length) : 0,
      submissionsByDay: Array.from(dayMap.entries()).map(([date, count]) => ({ date, count })).sort((a, b) => a.date.localeCompare(b.date)),
      riskDistribution: riskDist as AdminDashboardStats['riskDistribution'],
      departmentScores: Array.from(deptMap.entries()).map(([department, { total, count }]) => ({
        department,
        avgScore: Math.round(total / count),
        submissions: count,
      })),
    };
    return HttpResponse.json(stats);
  }),

  // ─── Quizzes ──────────────────────────────────────
  http.get(`${BASE}/quizzes`, async () => {
    await delay(300);
    return HttpResponse.json(quizzes);
  }),

  http.get(`${BASE}/quizzes/leaderboard`, async () => {
    await delay(200);
    return HttpResponse.json(leaderboard);
  }),

  http.get(`${BASE}/quizzes/:id`, async ({ params }) => {
    await delay(200);
    const quiz = quizzes.find((q) => q.id === params['id']);
    if (!quiz) return HttpResponse.json({ error: 'Not Found', message: 'Quiz not found', statusCode: 404 }, { status: 404 });
    const qs = questions.filter((q) => q.quizId === quiz.id);
    return HttpResponse.json({ ...quiz, questions: qs });
  }),

  http.post(`${BASE}/quizzes/:id/attempt`, async ({ request, params }) => {
    await delay(500);
    const user = requireAuth(request);
    if (!user) return HttpResponse.json({ error: 'Unauthorized', message: 'Invalid token', statusCode: 401 }, { status: 401 });

    const quiz = quizzes.find((q) => q.id === params['id']);
    if (!quiz) return HttpResponse.json({ error: 'Not Found', message: 'Quiz not found', statusCode: 404 }, { status: 404 });

    const { answers } = (await request.json()) as { answers: number[] };
    const qs = questions.filter((q) => q.quizId === quiz.id);

    let score = 0;
    const totalPoints = qs.reduce((s, q) => s + q.points, 0);
    qs.forEach((q, i) => {
      if (answers[i] === q.correctIndex) score += q.points;
    });

    const attempt: QuizAttempt = {
      id: `a${nextAttemptId++}`,
      quizId: quiz.id,
      userId: user.id,
      score,
      totalPoints,
      passed: score / totalPoints >= 0.7,
      answers,
      completedAt: new Date().toISOString(),
    };
    sessionAttempts.push(attempt);

    return HttpResponse.json(attempt, { status: 201 });
  }),

  // ─── Admin: Users ─────────────────────────────────
  http.get(`${BASE}/admin/users`, async ({ request }) => {
    await delay(300);
    const admin = requireAdmin(request);
    if (!admin) return HttpResponse.json({ error: 'Forbidden', message: 'Admin access required', statusCode: 403 }, { status: 403 });
    return HttpResponse.json(users);
  }),

  http.patch(`${BASE}/admin/users/:id`, async ({ request, params }) => {
    await delay(300);
    const admin = requireAdmin(request);
    if (!admin) return HttpResponse.json({ error: 'Forbidden', message: 'Admin access required', statusCode: 403 }, { status: 403 });

    const user = users.find((u) => u.id === params['id']);
    if (!user) return HttpResponse.json({ error: 'Not Found', message: 'User not found', statusCode: 404 }, { status: 404 });

    const updates = (await request.json()) as Partial<{ role: 'USER' | 'ADMIN'; isApproved: boolean }>;
    if (updates.role) user.role = updates.role;
    if (updates.isApproved !== undefined) user.isApproved = updates.isApproved;

    return HttpResponse.json(user);
  }),

  // ─── Admin: Submissions ───────────────────────────
  http.get(`${BASE}/admin/submissions`, async ({ request }) => {
    await delay(300);
    const admin = requireAdmin(request);
    if (!admin) return HttpResponse.json({ error: 'Forbidden', message: 'Admin access required', statusCode: 403 }, { status: 403 });

    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') ?? '1');
    const limit = parseInt(url.searchParams.get('limit') ?? '10');
    const start = (page - 1) * limit;

    const res: PaginatedResponse<Submission> = {
      data: sessionSubmissions.slice(start, start + limit),
      total: sessionSubmissions.length,
      page,
      limit,
      totalPages: Math.ceil(sessionSubmissions.length / limit),
    };
    return HttpResponse.json(res);
  }),

  http.get(`${BASE}/admin/submissions/export`, async ({ request }) => {
    await delay(200);
    const admin = requireAdmin(request);
    if (!admin) return HttpResponse.json({ error: 'Forbidden', message: 'Admin access required', statusCode: 403 }, { status: 403 });

    const headers = 'id,userId,type,inputUrl,riskScore,riskLabel,createdAt\n';
    const rows = sessionSubmissions.map((s) => `${s.id},${s.userId},${s.type},"${s.inputUrl ?? ''}",${s.riskScore},${s.riskLabel},${s.createdAt}`).join('\n');
    return new HttpResponse(headers + rows, { headers: { 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename=submissions.csv' } });
  }),

  // ─── Admin: Domains ───────────────────────────────
  http.get(`${BASE}/admin/domains`, async ({ request }) => {
    await delay(200);
    const admin = requireAdmin(request);
    if (!admin) return HttpResponse.json({ error: 'Forbidden', message: 'Admin access required', statusCode: 403 }, { status: 403 });
    return HttpResponse.json(domainList);
  }),

  http.post(`${BASE}/admin/domains`, async ({ request }) => {
    await delay(300);
    const admin = requireAdmin(request);
    if (!admin) return HttpResponse.json({ error: 'Forbidden', message: 'Admin access required', statusCode: 403 }, { status: 403 });

    const body = (await request.json()) as { domain: string; type: 'WHITELIST' | 'BLACKLIST' };
    const entry = { id: `d${domainList.length + 1}`, domain: body.domain, type: body.type, addedBy: admin.id, createdAt: new Date().toISOString() };
    domainList.push(entry);
    return HttpResponse.json(entry, { status: 201 });
  }),

  http.delete(`${BASE}/admin/domains/:id`, async ({ request, params }) => {
    await delay(200);
    const admin = requireAdmin(request);
    if (!admin) return HttpResponse.json({ error: 'Forbidden', message: 'Admin access required', statusCode: 403 }, { status: 403 });

    const idx = domainList.findIndex((d) => d.id === params['id']);
    if (idx === -1) return HttpResponse.json({ error: 'Not Found', message: 'Domain not found', statusCode: 404 }, { status: 404 });
    domainList.splice(idx, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  // ─── Admin: Training Materials ────────────────────
  http.get(`${BASE}/admin/materials`, async ({ request }) => {
    await delay(200);
    requireAuth(request); // both users and admins can read
    return HttpResponse.json(trainingMaterials);
  }),

  // ─── Admin: Audit Log ─────────────────────────────
  http.get(`${BASE}/admin/audit`, async ({ request }) => {
    await delay(200);
    const admin = requireAdmin(request);
    if (!admin) return HttpResponse.json({ error: 'Forbidden', message: 'Admin access required', statusCode: 403 }, { status: 403 });
    return HttpResponse.json(auditLogs);
  }),

  // ─── Admin: Quiz CRUD ─────────────────────────────
  http.post(`${BASE}/admin/quizzes`, async ({ request }) => {
    await delay(400);
    const admin = requireAdmin(request);
    if (!admin) return HttpResponse.json({ error: 'Forbidden', message: 'Admin access required', statusCode: 403 }, { status: 403 });

    const body = (await request.json()) as { title: string; description: string; difficulty: string };
    const quiz = {
      id: `quiz${quizzes.length + 1}`,
      title: body.title,
      description: body.description,
      difficulty: body.difficulty as 'EASY' | 'MEDIUM' | 'HARD',
      questionCount: 0,
      createdBy: admin.id,
      createdAt: new Date().toISOString(),
    };
    quizzes.push(quiz);
    return HttpResponse.json(quiz, { status: 201 });
  }),

  http.delete(`${BASE}/admin/quizzes/:id`, async ({ request, params }) => {
    await delay(200);
    const admin = requireAdmin(request);
    if (!admin) return HttpResponse.json({ error: 'Forbidden', message: 'Admin access required', statusCode: 403 }, { status: 403 });

    const idx = quizzes.findIndex((q) => q.id === params['id']);
    if (idx === -1) return HttpResponse.json({ error: 'Not Found', message: 'Quiz not found', statusCode: 404 }, { status: 404 });
    quizzes.splice(idx, 1);
    return new HttpResponse(null, { status: 204 });
  }),
];
