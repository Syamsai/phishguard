import type {
  User,
  Submission,
  Signal,
  Quiz,
  Question,
  QuizAttempt,
  LeaderboardEntry,
  DomainEntry,
  TrainingMaterial,
  AuditLogEntry,
  RiskLabel,
} from '@/types';

// ─── Users ───────────────────────────────────────────────
export const users: User[] = [
  {
    id: 'u1',
    email: 'admin@phishguard.io',
    name: 'Alex Morgan',
    role: 'ADMIN',
    department: 'Security',
    isApproved: true,
    createdAt: '2025-11-01T10:00:00Z',
  },
  {
    id: 'u2',
    email: 'sarah@company.com',
    name: 'Sarah Chen',
    role: 'USER',
    department: 'Engineering',
    isApproved: true,
    createdAt: '2025-12-15T09:00:00Z',
  },
  {
    id: 'u3',
    email: 'james@company.com',
    name: 'James Wilson',
    role: 'USER',
    department: 'Marketing',
    isApproved: true,
    createdAt: '2026-01-10T14:30:00Z',
  },
  {
    id: 'u4',
    email: 'priya@company.com',
    name: 'Priya Patel',
    role: 'USER',
    department: 'HR',
    isApproved: false,
    createdAt: '2026-03-25T11:00:00Z',
  },
];

// passwords: admin→ "admin1234", others → "password1234"

// ─── Submissions ─────────────────────────────────────────
function makeSignals(riskLabel: RiskLabel): Signal[] {
  const map: Record<RiskLabel, Signal[]> = {
    SAFE: [],
    LOW: [
      { type: 'suspicious_tld', description: 'Uses .xyz TLD which is often associated with spam', severity: 'LOW', score: 15 },
    ],
    MEDIUM: [
      { type: 'url_shortener', description: 'URL shortener detected (bit.ly) — hides real destination', severity: 'MEDIUM', score: 20 },
      { type: 'suspicious_tld', description: 'Uses .top TLD commonly used in phishing', severity: 'LOW', score: 15 },
    ],
    HIGH: [
      { type: 'typosquatting', description: 'Domain "paypa1.com" resembles "paypal.com" (distance: 1)', severity: 'HIGH', score: 30 },
      { type: 'suspicious_tld', description: 'Uses .xyz TLD', severity: 'LOW', score: 15 },
      { type: 'excessive_subdomains', description: 'URL has 5 subdomains — unusual depth', severity: 'MEDIUM', score: 15 },
    ],
    CRITICAL: [
      { type: 'homoglyph', description: 'Domain uses Unicode characters resembling "google.com" (Cyrillic substitution)', severity: 'CRITICAL', score: 35 },
      { type: 'typosquatting', description: 'Domain "g00gle.com" resembles "google.com" (distance: 2)', severity: 'HIGH', score: 30 },
      { type: 'urlhaus_match', description: 'URL found in URLhaus malware database — tagged as malware_download', severity: 'CRITICAL', score: 80 },
      { type: 'ip_url', description: 'URL uses raw IP address instead of domain name', severity: 'HIGH', score: 25 },
    ],
  };
  return map[riskLabel] ?? [];
}

export const submissions: Submission[] = [
  { id: 's1', userId: 'u2', type: 'URL', inputUrl: 'https://google.com', riskScore: 0, riskLabel: 'SAFE', signals: makeSignals('SAFE'), createdAt: '2026-03-20T09:15:00Z' },
  { id: 's2', userId: 'u2', type: 'URL', inputUrl: 'https://secure-login.paypa1.xyz/verify', riskScore: 72, riskLabel: 'HIGH', signals: makeSignals('HIGH'), createdAt: '2026-03-21T11:30:00Z' },
  { id: 's3', userId: 'u2', type: 'URL', inputUrl: 'https://bit.ly/3xF2k9', riskScore: 45, riskLabel: 'MEDIUM', signals: makeSignals('MEDIUM'), createdAt: '2026-03-22T16:45:00Z' },
  { id: 's4', userId: 'u3', type: 'URL', inputUrl: 'http://192.168.1.1/admin/g00gle.com', riskScore: 92, riskLabel: 'CRITICAL', signals: makeSignals('CRITICAL'), createdAt: '2026-03-23T08:00:00Z' },
  { id: 's5', userId: 'u3', type: 'URL', inputUrl: 'https://docs.microsoft.com', riskScore: 0, riskLabel: 'SAFE', signals: makeSignals('SAFE'), createdAt: '2026-03-24T13:20:00Z' },
  { id: 's6', userId: 'u2', type: 'URL', inputUrl: 'https://amaz0n-deals.top/offer', riskScore: 68, riskLabel: 'HIGH', signals: makeSignals('HIGH'), createdAt: '2026-03-25T10:10:00Z' },
  { id: 's7', userId: 'u3', type: 'URL', inputUrl: 'https://example.xyz/free-prize', riskScore: 22, riskLabel: 'LOW', signals: makeSignals('LOW'), createdAt: '2026-03-26T15:00:00Z' },
  { id: 's8', userId: 'u2', type: 'URL', inputUrl: 'https://github.com', riskScore: 0, riskLabel: 'SAFE', signals: makeSignals('SAFE'), createdAt: '2026-03-27T09:30:00Z' },
  { id: 's9', userId: 'u2', type: 'URL', inputUrl: 'https://secure.bankofamerica.com.evil.tk/login', riskScore: 88, riskLabel: 'CRITICAL', signals: makeSignals('CRITICAL'), createdAt: '2026-03-28T14:00:00Z' },
  { id: 's10', userId: 'u3', type: 'URL', inputUrl: 'https://linkedin.com', riskScore: 0, riskLabel: 'SAFE', signals: makeSignals('SAFE'), createdAt: '2026-03-29T08:00:00Z' },
];

// ─── Quizzes ─────────────────────────────────────────────
export const questions: Question[] = [
  // Quiz 1 questions
  { id: 'q1', quizId: 'quiz1', text: 'Which of the following is a common sign of a phishing email?', options: ['Email from your manager', 'Urgent request to verify your account immediately', 'Newsletter from a subscribed service', 'Calendar invite from a coworker'], correctIndex: 1, explanation: 'Phishing emails often create urgency to trick you into acting without thinking.', points: 20 },
  { id: 'q2', quizId: 'quiz1', text: 'What should you do if you receive a suspicious email with a link?', options: ['Click the link to check if it is real', 'Forward it to all coworkers as a warning', 'Hover over the link to inspect the URL without clicking', 'Reply asking if it is legitimate'], correctIndex: 2, explanation: 'Hovering shows the actual URL destination. Never click suspicious links directly.', points: 20 },
  { id: 'q3', quizId: 'quiz1', text: 'What is "typosquatting"?', options: ['A type of ransomware', 'Registering domains that mimic popular sites with small typos', 'A social engineering technique used over the phone', 'A method to encrypt stolen data'], correctIndex: 1, explanation: 'Typosquatting exploits common typing mistakes, e.g., "gogle.com" instead of "google.com".', points: 20 },
  { id: 'q4', quizId: 'quiz1', text: 'Which URL is most likely a phishing attempt?', options: ['https://accounts.google.com/signin', 'https://google.com.account-verify.xyz/login', 'https://mail.google.com/inbox', 'https://support.google.com/account'], correctIndex: 1, explanation: 'The legitimate domain is "account-verify.xyz" — "google.com" is just a subdomain used to deceive.', points: 20 },
  { id: 'q5', quizId: 'quiz1', text: 'What does HTTPS guarantee about a website?', options: ['The website is safe and trustworthy', 'Your connection to the site is encrypted', 'The site has been verified by the government', 'The site cannot contain malware'], correctIndex: 1, explanation: 'HTTPS means encrypted connection, not that the site itself is safe. Phishing sites can use HTTPS.', points: 20 },
  // Quiz 2 questions
  { id: 'q6', quizId: 'quiz2', text: 'What is spear phishing?', options: ['Phishing targeting a specific individual or organization', 'A phishing technique using phone calls', 'Mass email phishing campaigns', 'Phishing through social media ads'], correctIndex: 0, explanation: 'Spear phishing is targeted — attackers research the victim to craft convincing messages.', points: 25 },
  { id: 'q7', quizId: 'quiz2', text: 'Which of these is a homoglyph attack?', options: ['Using bit.ly to shorten URLs', 'Replacing "o" with Cyrillic "о" in a domain name', 'Sending emails at odd hours', 'Using a free email provider'], correctIndex: 1, explanation: 'Homoglyph attacks use visually similar characters from different alphabets to create fake domains.', points: 25 },
  { id: 'q8', quizId: 'quiz2', text: 'What is the best action when you identify a phishing email at work?', options: ['Delete it immediately', 'Report it to your IT/security team', 'Reply to warn the sender', 'Post about it on social media'], correctIndex: 1, explanation: 'Reporting helps the security team block the threat for the entire organization.', points: 25 },
  { id: 'q9', quizId: 'quiz2', text: 'A URL uses a raw IP address (e.g., http://192.168.1.1/login). This is:', options: ['Always safe — IP addresses are more secure', 'Suspicious — legitimate sites use domain names', 'Normal for banking websites', 'Only dangerous on mobile devices'], correctIndex: 1, explanation: 'Legitimate services use domain names. Raw IP URLs are a strong phishing indicator.', points: 25 },
  // Quiz 3 questions
  { id: 'q10', quizId: 'quiz3', text: 'What is a "watering hole" attack?', options: ['Poisoning a water supply', 'Compromising a website frequently visited by the target group', 'Flooding a network with requests', 'A type of USB-based attack'], correctIndex: 1, explanation: 'Attackers compromise sites their targets frequently visit, then infect visitors.', points: 30 },
  { id: 'q11', quizId: 'quiz3', text: 'Which email header is most useful for investigating phishing?', options: ['Subject', 'Received (showing the email path)', 'Date', 'Content-Type'], correctIndex: 1, explanation: 'The "Received" headers show the actual path an email traveled, revealing its true origin.', points: 30 },
  { id: 'q12', quizId: 'quiz3', text: 'What is a BEC (Business Email Compromise) attack?', options: ['A virus that corrupts email attachments', 'An attacker impersonating an executive to authorize fraudulent transactions', 'A DDoS attack against email servers', 'Encrypting emails for ransom'], correctIndex: 1, explanation: 'BEC attacks impersonate C-level executives to trick employees into wiring money or sharing sensitive data.', points: 30 },
  { id: 'q13', quizId: 'quiz3', text: 'DMARC, DKIM, and SPF are used to:', options: ['Encrypt email contents', 'Authenticate email senders and prevent spoofing', 'Filter spam emails', 'Compress email attachments'], correctIndex: 1, explanation: 'These are email authentication protocols that help verify the sender\'s identity.', points: 30 },
];

export const quizzes: Quiz[] = [
  { id: 'quiz1', title: 'Phishing Basics', description: 'Test your knowledge of common phishing techniques and how to identify them.', difficulty: 'EASY', questionCount: 5, createdBy: 'u1', createdAt: '2026-01-15T10:00:00Z' },
  { id: 'quiz2', title: 'Advanced Phishing Tactics', description: 'Deep dive into sophisticated phishing methods including spear phishing and homoglyph attacks.', difficulty: 'MEDIUM', questionCount: 4, createdBy: 'u1', createdAt: '2026-02-10T10:00:00Z' },
  { id: 'quiz3', title: 'Enterprise Threat Intelligence', description: 'Advanced topics: BEC attacks, watering holes, email forensics, and authentication protocols.', difficulty: 'HARD', questionCount: 4, createdBy: 'u1', createdAt: '2026-03-01T10:00:00Z' },
];

export const quizAttempts: QuizAttempt[] = [
  { id: 'a1', quizId: 'quiz1', userId: 'u2', score: 80, totalPoints: 100, passed: true, answers: [1, 2, 1, 1, 0], completedAt: '2026-03-18T10:30:00Z' },
  { id: 'a2', quizId: 'quiz2', userId: 'u2', score: 75, totalPoints: 100, passed: true, answers: [0, 1, 1, 0], completedAt: '2026-03-20T14:00:00Z' },
  { id: 'a3', quizId: 'quiz1', userId: 'u3', score: 60, totalPoints: 100, passed: false, answers: [1, 0, 1, 0, 1], completedAt: '2026-03-22T09:00:00Z' },
];

export const leaderboard: LeaderboardEntry[] = [
  { rank: 1, userId: 'u2', userName: 'Sarah Chen', totalScore: 155, quizzesCompleted: 2 },
  { rank: 2, userId: 'u3', userName: 'James Wilson', totalScore: 60, quizzesCompleted: 1 },
];

// ─── Admin Data ──────────────────────────────────────────
export const domainList: DomainEntry[] = [
  { id: 'd1', domain: 'google.com', type: 'WHITELIST', addedBy: 'u1', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'd2', domain: 'microsoft.com', type: 'WHITELIST', addedBy: 'u1', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'd3', domain: 'github.com', type: 'WHITELIST', addedBy: 'u1', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'd4', domain: '*.evil.tk', type: 'BLACKLIST', addedBy: 'u1', createdAt: '2026-02-15T00:00:00Z' },
  { id: 'd5', domain: 'phishing-site.xyz', type: 'BLACKLIST', addedBy: 'u1', createdAt: '2026-03-01T00:00:00Z' },
];

export const trainingMaterials: TrainingMaterial[] = [
  { id: 'tm1', title: 'Phishing Awareness Guide 2026', filePath: '/uploads/phishing-guide-2026.pdf', uploadedBy: 'u1', createdAt: '2026-01-20T10:00:00Z' },
  { id: 'tm2', title: 'How to Report Suspicious Emails', filePath: '/uploads/reporting-guide.pdf', uploadedBy: 'u1', createdAt: '2026-02-05T10:00:00Z' },
  { id: 'tm3', title: 'Social Engineering Red Flags', filePath: '/uploads/social-engineering.pdf', uploadedBy: 'u1', createdAt: '2026-03-10T10:00:00Z' },
];

export const auditLogs: AuditLogEntry[] = [
  { id: 'al1', userId: 'u1', userName: 'Alex Morgan', action: 'LOGIN', detail: 'Admin login successful', ipAddress: '10.0.0.1', createdAt: '2026-03-29T08:00:00Z' },
  { id: 'al2', userId: 'u2', userName: 'Sarah Chen', action: 'ANALYSIS', detail: 'URL analyzed: https://secure.bankofamerica.com.evil.tk/login → CRITICAL (88)', ipAddress: '10.0.0.52', createdAt: '2026-03-28T14:00:00Z' },
  { id: 'al3', userId: 'u1', userName: 'Alex Morgan', action: 'DOMAIN_ADD', detail: 'Added *.evil.tk to BLACKLIST', ipAddress: '10.0.0.1', createdAt: '2026-02-15T00:00:00Z' },
  { id: 'al4', userId: 'u3', userName: 'James Wilson', action: 'QUIZ_ATTEMPT', detail: 'Completed "Phishing Basics" — Score: 60/100 (FAILED)', ipAddress: '10.0.0.77', createdAt: '2026-03-22T09:00:00Z' },
  { id: 'al5', userId: 'u2', userName: 'Sarah Chen', action: 'LOGIN', detail: 'User login successful', ipAddress: '10.0.0.52', createdAt: '2026-03-27T09:00:00Z' },
];
