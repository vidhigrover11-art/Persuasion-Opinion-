import {
  SORTING_STATEMENTS,
  StatementCategory,
  TEACHER_EMAILS,
} from '../data/curriculum';

export interface SortEvaluation {
  statementId: string;
  chosen: StatementCategory;
  expected: StatementCategory;
  isCorrect: boolean;
  explanation: string;
  clue: string;
}

export interface SortingSummary {
  answeredCount: number;
  totalCount: number;
  correctCount: number;
  accuracyPercent: number;
  isComplete: boolean;
  badgeTitle: string;
}

export interface HookDrafts {
  alliteration: string;
  figureOfSpeech: string;
  proverb: string;
}

export interface HookAnalysis {
  craftedCount: number;
  meetsGoal: boolean;
  hasAlliterationPattern: boolean;
  hasFigureCue: boolean;
  hasProverbDraft: boolean;
  checklist: {
    id: 'alliteration' | 'figure' | 'proverb';
    label: string;
    completed: boolean;
    feedback: string;
  }[];
}

export interface NotebookDraft {
  selectedTopicId: string;
  targetAudience: string;
  simpleOpinion: string;
  persuasiveClaim: string;
  supportingReason: string;
  hookAlliteration: string;
  hookFigureOfSpeech: string;
  hookProverb: string;
  spotDifferenceAnswer: string;
  sortBestScore: number;
  slidesCompleted: number;
}

export interface SpeechEmailParams {
  toEmails: string[];
  studentName: string;
  studentEmail: string;
  topicTitle: string;
  targetAudience: string;
  persuasiveClaim: string;
  hooksUsed: string[];
  speechNotes: string;
  durationSeconds: number;
  audioBase64?: string;
  audioMimeType?: string;
  audioFileName?: string;
}

export function isTeacherEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return TEACHER_EMAILS.some((teacherEmail) => teacherEmail.toLowerCase() === normalized);
}

export function evaluateSortAnswer(
  statementId: string,
  chosen: StatementCategory
): SortEvaluation {
  const found = SORTING_STATEMENTS.find((s) => s.id === statementId);
  if (!found) {
    throw new Error(`Unknown statement ID: ${statementId}`);
  }
  return {
    statementId,
    chosen,
    expected: found.category,
    isCorrect: found.category === chosen,
    explanation: found.explanation,
    clue: found.clue,
  };
}

export function computeSortingSummary(
  answers: Record<string, StatementCategory>
): SortingSummary {
  const totalCount = SORTING_STATEMENTS.length;
  let answeredCount = 0;
  let correctCount = 0;

  for (const statement of SORTING_STATEMENTS) {
    const chosen = answers[statement.id];
    if (chosen) {
      answeredCount += 1;
      if (chosen === statement.category) {
        correctCount += 1;
      }
    }
  }

  const accuracyPercent =
    answeredCount === 0 ? 0 : Math.round((correctCount / answeredCount) * 100);
  const isComplete = answeredCount === totalCount;

  let badgeTitle = 'Meadow Apprentice';
  if (correctCount >= 9) {
    badgeTitle = 'Master Persuasion Botanist';
  } else if (correctCount >= 7) {
    badgeTitle = 'Clever Claim Keeper';
  } else if (correctCount >= 4) {
    badgeTitle = 'Growing Garden Detective';
  }

  return {
    answeredCount,
    totalCount,
    correctCount,
    accuracyPercent,
    isComplete,
    badgeTitle,
  };
}

export function detectAlliteration(text: string): boolean {
  const words = text
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !['the', 'and', 'for', 'our', 'are', 'with', 'that', 'this', 'from'].includes(w));

  if (words.length < 2) return false;

  const counts = new Map<string, number>();
  for (const word of words) {
    const first = word[0];
    if (!first || 'aeiou'.includes(first)) continue;
    counts.set(first, (counts.get(first) ?? 0) + 1);
    if ((counts.get(first) ?? 0) >= 2) {
      return true;
    }
  }
  return false;
}

export function analyzeHookDrafts(hooks: HookDrafts): HookAnalysis {
  const allitTrimmed = hooks.alliteration.trim();
  const figTrimmed = hooks.figureOfSpeech.trim();
  const provTrimmed = hooks.proverb.trim();

  const allitDone = allitTrimmed.length >= 12;
  const hasAlliterationPattern = allitDone && detectAlliteration(allitTrimmed);

  const figDone = figTrimmed.length >= 12;
  const hasFigureCue =
    figDone &&
    /\b(like|as|is a|are a|turns|becomes|million|heartbeat|battery|window|garden|mountain|storm|ocean|rocket|magic|blank)\b/i.test(
      figTrimmed
    );

  const provDone = provTrimmed.length >= 12;

  const craftedCount = [allitDone, figDone, provDone].filter(Boolean).length;

  return {
    craftedCount,
    meetsGoal: craftedCount >= 2,
    hasAlliterationPattern,
    hasFigureCue,
    hasProverbDraft: provDone,
    checklist: [
      {
        id: 'alliteration',
        label: 'Alliteration Hook',
        completed: allitDone,
        feedback: !allitDone
          ? 'Write a full opening line (12+ characters) with repeating starting sounds.'
          : hasAlliterationPattern
            ? 'Catchy sound rhythm detected!'
            : 'Good start—try repeating the same starting consonant sound in 2–3 words.',
      },
      {
        id: 'figure',
        label: 'Figure of Speech Hook',
        completed: figDone,
        feedback: !figDone
          ? 'Paint a vivid image using a simile ("like/as"), metaphor, or playful exaggeration.'
          : hasFigureCue
            ? 'Vivid imagery detected!'
            : 'Nice line—consider adding a "like" simile or bold metaphor picture.',
      },
      {
        id: 'proverb',
        label: 'Proverb Hook',
        completed: provDone,
        feedback: !provDone
          ? 'Open with a timeless wise saying and connect it to your claim.'
          : 'Wise saying ready to open your speech!',
      },
    ],
  };
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function clampString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function sanitizeId(value: string, fallback = 'default-id'): string {
  const cleaned = value.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function sanitizeNotebookFields(
  draft: NotebookDraft,
  studentId: string,
  studentName: string,
  studentEmail: string
) {
  return {
    studentId: sanitizeId(studentId, 'student'),
    studentName: clampString(studentName || 'Grade 5 Student', 100),
    studentEmail: clampString(studentEmail || '', 160),
    selectedTopicId: sanitizeId(draft.selectedTopicId, 'school-garden'),
    targetAudience: clampString(draft.targetAudience || 'School Principal', 64),
    simpleOpinion: clampString(draft.simpleOpinion || '', 600),
    persuasiveClaim: clampString(draft.persuasiveClaim || '', 800),
    supportingReason: clampString(draft.supportingReason || '', 800),
    hookAlliteration: clampString(draft.hookAlliteration || '', 500),
    hookFigureOfSpeech: clampString(draft.hookFigureOfSpeech || '', 500),
    hookProverb: clampString(draft.hookProverb || '', 500),
    spotDifferenceAnswer: clampString(draft.spotDifferenceAnswer || '', 800),
    sortBestScore: Math.max(0, Math.min(10, Math.floor(draft.sortBestScore || 0))),
    slidesCompleted: Math.max(0, Math.min(6, Math.floor(draft.slidesCompleted || 0))),
  };
}

export function sanitizeSubmissionFields(params: {
  submissionId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  topicTitle: string;
  targetAudience: string;
  persuasiveClaim: string;
  hooksUsed: string[];
  speechNotes: string;
  durationSeconds: number;
  audioFileName: string;
  sentToEmails: string[];
  sentViaGmail: boolean;
}) {
  const cleanHooks = params.hooksUsed
    .map((h) => clampString(h, 500))
    .filter((h) => h.length > 0)
    .slice(0, 3);

  const cleanRecipients = params.sentToEmails
    .map((e) => clampString(e, 160))
    .filter((e) => e.length > 0)
    .slice(0, 2);

  return {
    submissionId: sanitizeId(params.submissionId, 'sub-1'),
    studentId: sanitizeId(params.studentId, 'student'),
    studentName: clampString(params.studentName || 'Grade 5 Student', 100),
    studentEmail: clampString(params.studentEmail || '', 160),
    topicTitle: clampString(params.topicTitle || 'My Persuasive Speech', 140),
    targetAudience: clampString(params.targetAudience || 'School Principal', 64),
    persuasiveClaim: clampString(params.persuasiveClaim || '', 800),
    hooksUsed: cleanHooks,
    speechNotes: clampString(params.speechNotes || '', 1500),
    durationSeconds: Math.max(0, Math.min(600, Math.floor(params.durationSeconds || 0))),
    audioFileName: clampString(params.audioFileName || 'opinion-speech.webm', 120),
    sentToEmails: cleanRecipients.length > 0 ? cleanRecipients : [...TEACHER_EMAILS],
    sentViaGmail: Boolean(params.sentViaGmail),
    status: 'submitted' as const,
    teacherNote: '',
  };
}

export function utf8ToBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  const base64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64');
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function wrapBase64Lines(base64: string, lineLength = 76): string {
  const lines: string[] = [];
  for (let i = 0; i < base64.length; i += lineLength) {
    lines.push(base64.slice(i, i + lineLength));
  }
  return lines.join('\r\n');
}

export function buildGmailMimeMessage(params: SpeechEmailParams): {
  rawMime: string;
  encodedRaw: string;
} {
  const boundary = 'meadowbook_speech_boundary_2026';
  const safeStudent = params.studentName.replace(/[\r\n]/g, ' ').trim() || 'Grade 5 Student';
  const safeTopic = params.topicTitle.replace(/[\r\n]/g, ' ').trim() || 'Opinion Speech';
  const subject = `Grade 5 Persuasive Speech: ${safeStudent} — ${safeTopic}`;

  const hooksBlock =
    params.hooksUsed.length > 0
      ? params.hooksUsed.map((h, i) => `  ${i + 1}. ${h}`).join('\r\n')
      : '  (No hooks typed yet)';

  const textBody = [
    'Meadowbook Grade 5 — Opinion vs. Persuasion & Persuasive Hook Submission',
    '======================================================================',
    `Student: ${safeStudent} (${params.studentEmail})`,
    `Topic: ${safeTopic}`,
    `Target Audience: ${params.targetAudience}`,
    `Recording Length: ${formatDuration(params.durationSeconds)}`,
    '',
    'Persuasive Claim:',
    params.persuasiveClaim || '(Not entered)',
    '',
    'Crafted Opening Hooks:',
    hooksBlock,
    '',
    'Speech Script / Notes:',
    params.speechNotes || '(Spoken directly on recording)',
    '',
    params.audioBase64
      ? `Attached Audio Recording: ${params.audioFileName || 'opinion-speech.webm'}`
      : 'Note: Sent without an audio file attachment.',
  ].join('\r\n');

  const headers = [
    `To: ${params.toEmails.join(', ')}`,
    `Subject: ${subject}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
  ];

  const parts: string[] = [
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: 7bit',
    '',
    textBody,
  ];

  if (params.audioBase64 && params.audioBase64.length > 0) {
    const mimeType = params.audioMimeType || 'audio/webm';
    const fileName = (params.audioFileName || 'opinion-speech.webm').replace(/[^a-zA-Z0-9._-]/g, '_');
    parts.push(
      `--${boundary}`,
      `Content-Type: ${mimeType}; name="${fileName}"`,
      'Content-Transfer-Encoding: base64',
      `Content-Disposition: attachment; filename="${fileName}"`,
      '',
      wrapBase64Lines(params.audioBase64)
    );
  }

  parts.push(`--${boundary}--`, '');

  const rawMime = `${headers.join('\r\n')}\r\n\r\n${parts.join('\r\n')}`;
  return {
    rawMime,
    encodedRaw: utf8ToBase64Url(rawMime),
  };
}
