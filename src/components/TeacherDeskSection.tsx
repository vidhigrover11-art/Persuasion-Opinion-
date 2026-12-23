import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  BookOpen,
  CheckCircle2,
  Mail,
  MessageSquare,
  Mic,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { TEACHER_EMAILS } from '../data/curriculum';
import {
  StoredNotebook,
  StoredSubmission,
  saveTeacherSubmissionFeedback,
} from '../lib/firebase';
import { formatDuration } from '../utils/workshopLogic';
import { GoogleLogoSvg } from './TopBar';

interface TeacherDeskSectionProps {
  user: User | null;
  isTeacher: boolean;
  onSignIn: () => Promise<void>;
  submissions: StoredSubmission[];
  notebooks: StoredNotebook[];
  isLoading: boolean;
  onRefresh: () => Promise<void>;
  onFeedbackSaved: (submissionId: string, note: string) => void;
}

export const TeacherDeskSection: React.FC<TeacherDeskSectionProps> = ({
  user,
  isTeacher,
  onSignIn,
  submissions,
  notebooks,
  isLoading,
  onRefresh,
  onFeedbackSaved,
}) => {
  const [deskTab, setDeskTab] = useState<'speeches' | 'notebooks'>('speeches');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);

  const handleSaveFeedback = async (sub: StoredSubmission) => {
    const note = (noteDrafts[sub.submissionId] ?? sub.teacherNote).trim();
    if (!note) return;
    setSavingId(sub.submissionId);
    try {
      await saveTeacherSubmissionFeedback(sub.submissionId, note);
      onFeedbackSaved(sub.submissionId, note);
      setSavedNoticeId(sub.submissionId);
    } finally {
      setSavingId(null);
    }
  };

  if (!user || !isTeacher) {
    return (
      <div className="max-w-2xl mx-auto pixel-card rounded-lg p-8 sm:p-10 space-y-6">
        <div className="flex items-center gap-3 text-[#2845C7]">
          <ShieldCheck className="w-6 h-6 shrink-0" />
          <p className="text-xs font-bold">Teacher Review Desk · Linked Educator Access</p>
        </div>

        <div>
          <h1 className="font-display text-3xl font-bold text-[#2A1B47]">
            Welcome to the Teacher Desk
          </h1>
          <p className="text-sm text-[#4F3D6E] mt-2 leading-relaxed">
            This private space lets you review Grade 5 students’ saved Hook Diaries, check their Sort Studio scores, inspect emailed opinion speech logs, and write encouraging feedback notes.
          </p>
        </div>

        <div className="p-4 rounded-lg bg-[#FFF5E4] border-2 border-[#2A1B47]/20 space-y-1.5 text-xs text-[#4F3D6E]">
          <p className="font-bold text-[#2A1B47]">Authorized Teacher Accounts:</p>
          <p>{TEACHER_EMAILS.join('  ·  ')}</p>
          {user && !isTeacher && (
            <p className="text-[#D92662] pt-1 font-semibold">
              Currently signed in as {user.email} (Student account). Sign in with either teacher email above to open the Teacher Desk.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onSignIn}
          className="gsi-material-button"
        >
          <GoogleLogoSvg />
          <span>Sign in with Teacher Google Account</span>
        </button>
      </div>
    );
  }

  const reviewedCount = submissions.filter((s) => s.status === 'reviewed').length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b-2 border-[#2A1B47] pb-6">
        <div>
          <p className="text-xs font-bold text-[#2845C7]">
            Teacher Desk · Signed in as {user.email}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2A1B47] mt-1">
            Grade 5 Class Submissions & Diaries
          </h1>
          <p className="text-sm text-[#4F3D6E] mt-2">
            Audio speech recordings arrive directly in your Gmail inbox ({TEACHER_EMAILS.join(' & ')}), and every student’s hooks and diary progress appear right here.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg pixel-btn-secondary text-xs font-bold whitespace-nowrap self-start md:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Class Data</span>
        </button>
      </div>

      {/* Overview Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="pixel-card rounded-lg p-5">
          <p className="text-xs font-semibold text-[#6B5A8C]">Speech Submissions</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#2A1B47] mt-1">
            {submissions.length}
          </p>
        </div>
        <div className="pixel-card rounded-lg p-5">
          <p className="text-xs font-semibold text-[#6B5A8C]">Reviewed Speeches</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#0D7A5F] mt-1">
            {reviewedCount}
          </p>
        </div>
        <div className="pixel-card rounded-lg p-5">
          <p className="text-xs font-semibold text-[#6B5A8C]">Student Diaries</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#2845C7] mt-1">
            {notebooks.length}
          </p>
        </div>
        <div className="pixel-card rounded-lg p-5">
          <p className="text-xs font-semibold text-[#6B5A8C]">Avg Sort Score</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#D92662] mt-1">
            {notebooks.length === 0
              ? '—'
              : `${(
                  notebooks.reduce((sum, n) => sum + (n.sortBestScore || 0), 0) /
                  notebooks.length
                ).toFixed(1)}/10`}
          </p>
        </div>
      </div>

      {/* Segmented View Toggle */}
      <div className="inline-flex items-center gap-1 p-1 bg-[#EFE6D8] border-2 border-[#2A1B47]/20 rounded-lg">
        <button
          type="button"
          onClick={() => setDeskTab('speeches')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-bold transition-colors whitespace-nowrap ${
            deskTab === 'speeches'
              ? 'bg-[#FFFFFF] text-[#2A1B47] border border-[#2A1B47]/25'
              : 'text-[#524270] hover:text-[#2A1B47]'
          }`}
        >
          <Mic className="w-3.5 h-3.5" />
          <span>Emailed Speeches ({submissions.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setDeskTab('notebooks')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-bold transition-colors whitespace-nowrap ${
            deskTab === 'notebooks'
              ? 'bg-[#FFFFFF] text-[#2A1B47] border border-[#2A1B47]/25'
              : 'text-[#524270] hover:text-[#2A1B47]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Student Diaries ({notebooks.length})</span>
        </button>
      </div>

      {/* Speech Submissions List */}
      {deskTab === 'speeches' && (
        <div className="space-y-4">
          {submissions.length === 0 ? (
            <div className="pixel-card rounded-lg p-8 text-center">
              <p className="font-display text-xl font-bold text-[#2A1B47]">No speech submissions yet</p>
              <p className="text-sm text-[#524270] mt-1">
                As soon as your Grade 5 students record and email their opinion speeches, they will appear here automatically.
              </p>
            </div>
          ) : (
            submissions.map((sub) => {
              const draftNote = noteDrafts[sub.submissionId] ?? sub.teacherNote;
              return (
                <article
                  key={sub.submissionId}
                  className="pixel-card rounded-lg p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-[#EFE6D8] pb-3">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-[#2A1B47]">
                        {sub.studentName} · {sub.topicTitle}
                      </h2>
                      <p className="text-xs text-[#6B5A8C] mt-0.5">
                        {sub.studentEmail} · Audience: {sub.targetAudience} · Audio:{' '}
                        <span className="font-mono-tabular">
                          {formatDuration(sub.durationSeconds)}
                        </span>{' '}
                        ({sub.audioFileName})
                      </p>
                    </div>
                    <span
                      className={`text-xs font-bold inline-flex items-center gap-1.5 ${
                        sub.status === 'reviewed' ? 'text-[#0D7A5F]' : 'text-[#B45309]'
                      }`}
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>
                        {sub.status === 'reviewed' ? 'Reviewed' : 'Sent via Gmail · Needs Review'}
                      </span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-[#2845C7]">Persuasive Claim</p>
                      <p className="text-[#2A1B47] leading-relaxed">{sub.persuasiveClaim}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-[#D92662]">
                        Crafted Opening Hooks ({sub.hooksUsed.length})
                      </p>
                      {sub.hooksUsed.length === 0 ? (
                        <p className="text-xs text-[#6B5A8C] italic">No hooks entered</p>
                      ) : (
                        <ul className="space-y-1 text-xs text-[#4F3D6E]">
                          {sub.hooksUsed.map((h, i) => (
                            <li key={i}>
                              {i + 1}. “{h}”
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  {sub.speechNotes && (
                    <div className="p-3.5 rounded-lg bg-[#FFF5E4] border-2 border-[#2A1B47]/20 text-xs text-[#4F3D6E]">
                      <span className="font-bold text-[#2A1B47]">Speech Notes: </span>
                      {sub.speechNotes}
                    </div>
                  )}

                  {/* Teacher Feedback Box */}
                  <div className="pt-3 border-t-2 border-[#EFE6D8] flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                    <div className="flex-1">
                      <label
                        htmlFor={`feedback-${sub.submissionId}`}
                        className="block text-xs font-bold text-[#2A1B47] mb-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5 inline mr-1" />
                        Encouraging Feedback Note for {sub.studentName}
                      </label>
                      <input
                        id={`feedback-${sub.submissionId}`}
                        type="text"
                        maxLength={600}
                        value={draftNote}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({
                            ...prev,
                            [sub.submissionId]: e.target.value,
                          }))
                        }
                        placeholder="Example: Loved your alliteration hook! Great job explaining why the principal would agree."
                        className="w-full h-10 rounded-lg border-2 border-[#2A1B47]/35 bg-[#FFFFFF] px-3 text-sm text-[#2A1B47] focus:outline-none focus:border-[#D92662]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSaveFeedback(sub)}
                      disabled={savingId === sub.submissionId || !draftNote.trim()}
                      className="px-4 h-10 rounded-lg pixel-btn-primary text-xs font-bold disabled:opacity-50 whitespace-nowrap"
                    >
                      {savingId === sub.submissionId ? 'Saving...' : 'Save Feedback'}
                    </button>
                  </div>

                  {savedNoticeId === sub.submissionId && (
                    <p className="text-xs text-[#0D7A5F] font-semibold inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Feedback saved to student’s Speech Studio!</span>
                    </p>
                  )}
                </article>
              );
            })
          )}
        </div>
      )}

      {/* Student Diaries List */}
      {deskTab === 'notebooks' && (
        <div className="space-y-4">
          {notebooks.length === 0 ? (
            <div className="pixel-card rounded-lg p-8 text-center">
              <p className="font-display text-xl font-bold text-[#2A1B47]">No saved diaries yet</p>
              <p className="text-sm text-[#524270] mt-1">
                When students sign in and save their Hook Diary, their progress will show up here.
              </p>
            </div>
          ) : (
            notebooks.map((nb) => (
              <article
                key={nb.studentId}
                className="pixel-card rounded-lg p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#EFE6D8] pb-3">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#2A1B47]">
                      {nb.studentName}
                    </h3>
                    <p className="text-xs text-[#6B5A8C]">{nb.studentEmail}</p>
                  </div>
                  <p className="text-xs font-bold text-[#2845C7] font-mono-tabular">
                    Sort Best: {nb.sortBestScore}/10 · Slides: {nb.slidesCompleted}/6 · Audience: {nb.targetAudience}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-lg bg-[#FFF8DC]/80 border-2 border-[#E6B84C]">
                    <p className="font-bold text-[#B45309]">Simple Opinion</p>
                    <p className="text-[#2A1B47] mt-1">{nb.simpleOpinion || '—'}</p>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#EEF3FF]/80 border-2 border-[#94B0F8]">
                    <p className="font-bold text-[#2845C7]">Persuasive Claim</p>
                    <p className="text-[#2A1B47] mt-1">{nb.persuasiveClaim || '—'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-[#EEF3FF] border-2 border-[#B8CAFF]">
                    <p className="font-bold text-[#2845C7]">Alliteration Hook</p>
                    <p className="text-[#2A1B47] mt-1">{nb.hookAlliteration || '—'}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#FFF0F5] border-2 border-[#F4B6CC]">
                    <p className="font-bold text-[#D92662]">Figure of Speech Hook</p>
                    <p className="text-[#2A1B47] mt-1">{nb.hookFigureOfSpeech || '—'}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#E9FBF4] border-2 border-[#8EE0C7]">
                    <p className="font-bold text-[#0D7A5F]">Proverb Hook</p>
                    <p className="text-[#2A1B47] mt-1">{nb.hookProverb || '—'}</p>
                  </div>
                </div>

                {nb.spotDifferenceAnswer && (
                  <p className="text-xs text-[#4F3D6E] pt-1">
                    <span className="font-bold text-[#2A1B47]">Reflection: </span>
                    {nb.spotDifferenceAnswer}
                  </p>
                )}
              </article>
            ))
          )}
        </div>
      )}
    </div>
  );
};
