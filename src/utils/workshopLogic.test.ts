import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeHookDrafts,
  buildGmailMimeMessage,
  computeSortingSummary,
  detectAlliteration,
  evaluateSortAnswer,
  formatDuration,
  isTeacherEmail,
  sanitizeNotebookFields,
  sanitizeSubmissionFields,
} from './workshopLogic';

test('isTeacherEmail recognizes both configured teacher emails case-insensitively', () => {
  assert.equal(isTeacherEmail('vidhigrover11@gmail.com'), true);
  assert.equal(isTeacherEmail('VIDHIGROVER11@GMAIL.COM'), true);
  assert.equal(isTeacherEmail('vgrover@kiitis.ac.in'), true);
  assert.equal(isTeacherEmail('student5@school.edu'), false);
  assert.equal(isTeacherEmail(null), false);
});

test('evaluateSortAnswer distinguishes Opinion Only from Persuasive Claim', () => {
  const opinionCheck = evaluateSortAnswer('s1', 'opinion');
  assert.equal(opinionCheck.isCorrect, true);
  assert.equal(opinionCheck.expected, 'opinion');

  const wrongCheck = evaluateSortAnswer('s2', 'opinion');
  assert.equal(wrongCheck.isCorrect, false);
  assert.equal(wrongCheck.expected, 'persuasive');
});

test('computeSortingSummary calculates accuracy, completion, and mastery badge', () => {
  const partial = computeSortingSummary({
    s1: 'opinion',
    s2: 'persuasive',
    s3: 'persuasive', // incorrect
  });
  assert.equal(partial.answeredCount, 3);
  assert.equal(partial.correctCount, 2);
  assert.equal(partial.accuracyPercent, 67);
  assert.equal(partial.isComplete, false);

  const perfect = computeSortingSummary({
    s1: 'opinion',
    s2: 'persuasive',
    s3: 'opinion',
    s4: 'persuasive',
    s5: 'opinion',
    s6: 'persuasive',
    s7: 'opinion',
    s8: 'persuasive',
    s9: 'opinion',
    s10: 'persuasive',
  });
  assert.equal(perfect.isComplete, true);
  assert.equal(perfect.correctCount, 10);
  assert.equal(perfect.badgeTitle, 'Master Persuasion Botanist');
});

test('detectAlliteration and analyzeHookDrafts validate 2-3 crafted hooks', () => {
  assert.equal(detectAlliteration('Bright butterflies bring backyard beauty'), true);
  assert.equal(detectAlliteration('Cats jump over red walls'), false);

  const analysis = analyzeHookDrafts({
    alliteration: 'Fresh fragrant fruit fuels focused fifth graders!',
    figureOfSpeech: 'A schoolyard without flowers is like a storybook with blank pages.',
    proverb: '',
  });

  assert.equal(analysis.craftedCount, 2);
  assert.equal(analysis.meetsGoal, true);
  assert.equal(analysis.hasAlliterationPattern, true);
  assert.equal(analysis.hasFigureCue, true);
  assert.equal(analysis.hasProverbDraft, false);
});

test('formatDuration renders mm:ss cleanly', () => {
  assert.equal(formatDuration(0), '00:00');
  assert.equal(formatDuration(9), '00:09');
  assert.equal(formatDuration(75), '01:15');
});

test('sanitizeNotebookFields enforces blueprint length and bounds', () => {
  const sanitized = sanitizeNotebookFields(
    {
      selectedTopicId: 'school-garden!!!',
      targetAudience: 'School Principal',
      simpleOpinion: 'a'.repeat(900),
      persuasiveClaim: 'b'.repeat(900),
      supportingReason: 'Reason',
      hookAlliteration: 'c'.repeat(700),
      hookFigureOfSpeech: 'Simile',
      hookProverb: 'Proverb',
      spotDifferenceAnswer: 'Diff',
      sortBestScore: 25,
      slidesCompleted: -2,
    },
    'uid_123',
    'Aarav',
    'aarav@example.com'
  );

  assert.equal(sanitized.selectedTopicId, 'school-garden');
  assert.equal(sanitized.simpleOpinion.length, 600);
  assert.equal(sanitized.persuasiveClaim.length, 800);
  assert.equal(sanitized.hookAlliteration.length, 500);
  assert.equal(sanitized.sortBestScore, 10);
  assert.equal(sanitized.slidesCompleted, 0);
});

test('sanitizeSubmissionFields caps hooks to 3 and recipients to 2', () => {
  const sanitized = sanitizeSubmissionFields({
    submissionId: 'sub_abc',
    studentId: 'uid_123',
    studentName: 'Maya',
    studentEmail: 'maya@example.com',
    topicTitle: 'School Garden',
    targetAudience: 'Principal',
    persuasiveClaim: 'We should plant a garden.',
    hooksUsed: ['h1', 'h2', 'h3', 'h4'],
    speechNotes: 'Notes',
    durationSeconds: 42,
    audioFileName: 'speech.webm',
    sentToEmails: ['vidhigrover11@gmail.com', 'vgrover@kiitis.ac.in', 'extra@example.com'],
    sentViaGmail: true,
  });

  assert.equal(sanitized.hooksUsed.length, 3);
  assert.equal(sanitized.sentToEmails.length, 2);
  assert.equal(sanitized.status, 'submitted');
  assert.equal(sanitized.teacherNote, '');
});

test('buildGmailMimeMessage includes both teacher emails and base64 audio attachment', () => {
  const { rawMime, encodedRaw } = buildGmailMimeMessage({
    toEmails: ['vidhigrover11@gmail.com', 'vgrover@kiitis.ac.in'],
    studentName: 'Diya',
    studentEmail: 'diya@school.edu',
    topicTitle: 'Plant a Butterfly Garden',
    targetAudience: 'School Principal',
    persuasiveClaim: 'Our school should plant a butterfly garden.',
    hooksUsed: ['Bright butterflies bring beauty!'],
    speechNotes: 'Hello Principal!',
    durationSeconds: 34,
    audioBase64: 'SGVsbG8gV29ybGQ=',
    audioMimeType: 'audio/webm',
    audioFileName: 'diya_speech.webm',
  });

  assert.match(rawMime, /To: vidhigrover11@gmail\.com, vgrover@kiitis\.ac\.in/);
  assert.match(rawMime, /Content-Disposition: attachment; filename="diya_speech\.webm"/);
  assert.match(rawMime, /SGVsbG8gV29ybGQ=/);
  assert.equal(encodedRaw.includes('+'), false);
  assert.equal(encodedRaw.includes('/'), false);
  assert.equal(encodedRaw.includes('='), false);
});
