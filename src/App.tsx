import { useCallback, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TopBar, WorkshopTab } from './components/TopBar';
import { StorySlidesSection } from './components/StorySlidesSection';
import { SortGardenSection } from './components/SortGardenSection';
import { HookNotebookSection } from './components/HookNotebookSection';
import { SpeechStudioSection } from './components/SpeechStudioSection';
import { TeacherDeskSection } from './components/TeacherDeskSection';
import { StatementCategory, TEACHER_EMAILS } from './data/curriculum';
import {
  StoredNotebook,
  StoredSubmission,
  listNotebooksForTeacher,
  listSpeechSubmissions,
  loadStudentNotebook,
  saveStudentNotebook,
  signInWithGoogleForWorkshop,
  signOutWorkshop,
  subscribeToAuth,
} from './lib/firebase';
import { NotebookDraft, isTeacherEmail } from './utils/workshopLogic';

const LOCAL_DRAFT_KEY = 'meadowbook_grade5_draft_v1';

const DEFAULT_DRAFT: NotebookDraft = {
  selectedTopicId: 'school-garden',
  targetAudience: 'School Principal',
  simpleOpinion: '',
  persuasiveClaim: '',
  supportingReason: '',
  hookAlliteration: '',
  hookFigureOfSpeech: '',
  hookProverb: '',
  spotDifferenceAnswer: '',
  sortBestScore: 0,
  slidesCompleted: 1,
};

function readLocalDraft(): NotebookDraft {
  try {
    const raw = window.localStorage.getItem(LOCAL_DRAFT_KEY);
    if (!raw) return DEFAULT_DRAFT;
    const parsed = JSON.parse(raw) as Partial<NotebookDraft>;
    return { ...DEFAULT_DRAFT, ...parsed };
  } catch {
    return DEFAULT_DRAFT;
  }
}

function WorkshopApp() {
  const [activeTab, setActiveTab] = useState<WorkshopTab>('slides');
  const [user, setUser] = useState<User | null>(null);
  const [hasGmailToken, setHasGmailToken] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [viewedSlides, setViewedSlides] = useState<number[]>([0]);
  const [sortAnswers, setSortAnswers] = useState<Record<string, StatementCategory>>({});
  const [draft, setDraft] = useState<NotebookDraft>(() => readLocalDraft());

  const [isSavingNotebook, setIsSavingNotebook] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const [submissions, setSubmissions] = useState<StoredSubmission[]>([]);
  const [teacherNotebooks, setTeacherNotebooks] = useState<StoredNotebook[]>([]);
  const [isLoadingDesk, setIsLoadingDesk] = useState(false);

  const teacherMode = isTeacherEmail(user?.email);

  // Sync local draft cache cleanly (never stores OAuth tokens)
  useEffect(() => {
    try {
      window.localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage quota errors
    }
  }, [draft]);

  const loadCloudDataForUser = useCallback(async (signedInUser: User) => {
    const asTeacher = isTeacherEmail(signedInUser.email);
    setIsLoadingDesk(true);
    try {
      const [cloudNotebook, cloudSubmissions, cloudClassNotebooks] = await Promise.all([
        loadStudentNotebook(signedInUser.uid),
        listSpeechSubmissions(signedInUser, asTeacher),
        asTeacher ? listNotebooksForTeacher() : Promise.resolve([]),
      ]);

      if (cloudNotebook) {
        setDraft({
          selectedTopicId: cloudNotebook.selectedTopicId,
          targetAudience: cloudNotebook.targetAudience,
          simpleOpinion: cloudNotebook.simpleOpinion,
          persuasiveClaim: cloudNotebook.persuasiveClaim,
          supportingReason: cloudNotebook.supportingReason,
          hookAlliteration: cloudNotebook.hookAlliteration,
          hookFigureOfSpeech: cloudNotebook.hookFigureOfSpeech,
          hookProverb: cloudNotebook.hookProverb,
          spotDifferenceAnswer: cloudNotebook.spotDifferenceAnswer,
          sortBestScore: cloudNotebook.sortBestScore,
          slidesCompleted: cloudNotebook.slidesCompleted,
        });
      }
      setSubmissions(cloudSubmissions);
      if (asTeacher) {
        setTeacherNotebooks(cloudClassNotebooks);
      }
    } catch (err) {
      console.error('Could not load saved cloud workshop data:', err);
    } finally {
      setIsLoadingDesk(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToAuth(({ user: nextUser, hasGmailToken: hasToken }) => {
      setUser(nextUser);
      setHasGmailToken(hasToken);
      if (nextUser) {
        loadCloudDataForUser(nextUser);
      } else {
        setSubmissions([]);
        setTeacherNotebooks([]);
      }
    });
    return unsubscribe;
  }, [loadCloudDataForUser]);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setAuthNotice(null);
    try {
      const res = await signInWithGoogleForWorkshop();
      setUser(res.user);
      setHasGmailToken(res.hasGmailToken);
      await loadCloudDataForUser(res.user);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in was cancelled.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthNotice('Sign-in did not complete. Please allow popups and try again.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutWorkshop();
    setUser(null);
    setHasGmailToken(false);
    setSubmissions([]);
    setTeacherNotebooks([]);
    setSaveMessage(null);
  };

  const handleSlideViewed = (slideIdx: number) => {
    setViewedSlides((prev) => {
      const next = prev.includes(slideIdx) ? prev : [...prev, slideIdx];
      setDraft((d) => ({
        ...d,
        slidesCompleted: Math.max(d.slidesCompleted, next.length),
      }));
      return next;
    });
  };

  const handleRecordSortAnswer = (
    statementId: string,
    choice: StatementCategory,
    score: number
  ) => {
    setSortAnswers((prev) => ({ ...prev, [statementId]: choice }));
    setDraft((prev) => ({
      ...prev,
      sortBestScore: Math.max(prev.sortBestScore, score),
    }));
  };

  const handleResetSort = () => {
    setSortAnswers({});
  };

  const handleUpdateDraft = (patch: Partial<NotebookDraft>) => {
    setSaveMessage(null);
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const handleSaveNotebook = async () => {
    setIsSavingNotebook(true);
    setSaveMessage(null);
    try {
      if (user) {
        await saveStudentNotebook(user, draft);
        setSaveMessage('Notebook saved to your Google account and visible on Teacher Desk!');
      } else {
        window.localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(draft));
        setSaveMessage(
          'Draft saved on this device. Sign in with Google anytime to back it up and share with your teacher.'
        );
      }
    } catch {
      setSaveMessage('Could not sync to cloud right now, but your draft is safely kept locally.');
    } finally {
      setIsSavingNotebook(false);
    }
  };

  const handleTabChange = (tab: WorkshopTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmissionCreated = (sub: StoredSubmission) => {
    setSubmissions((prev) => [sub, ...prev]);
  };

  const handleFeedbackSaved = (submissionId: string, note: string) => {
    setSubmissions((prev) =>
      prev.map((item) =>
        item.submissionId === submissionId
          ? { ...item, status: 'reviewed', teacherNote: note }
          : item
      )
    );
  };

  return (
    <div className="min-h-screen flex flex-col pixel-canvas text-[#2A1B47]">
      <TopBar
        activeTab={activeTab}
        onSelectTab={handleTabChange}
        user={user}
        isTeacher={teacherMode}
        hasGmailToken={hasGmailToken}
        isSigningIn={isSigningIn}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      {authNotice && (
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-4">
          <div
            role="alert"
            className="px-4 py-3 rounded-lg bg-[#FFF8DC] border-2 border-[#2A1B47] text-xs text-[#78350F] font-medium flex items-center justify-between gap-3"
          >
            <span>{authNotice}</span>
            <button
              type="button"
              onClick={() => setAuthNotice(null)}
              className="font-bold hover:underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {activeTab === 'slides' && (
          <StorySlidesSection
            viewedSlides={viewedSlides}
            onSlideViewed={handleSlideViewed}
            onNavigateTab={handleTabChange}
          />
        )}

        {activeTab === 'sort' && (
          <SortGardenSection
            answers={sortAnswers}
            onRecordAnswer={handleRecordSortAnswer}
            onResetSort={handleResetSort}
            onContinueToNotebook={() => handleTabChange('notebook')}
          />
        )}

        {activeTab === 'notebook' && (
          <HookNotebookSection
            draft={draft}
            onUpdateDraft={handleUpdateDraft}
            onSaveNotebook={handleSaveNotebook}
            isSaving={isSavingNotebook}
            saveMessage={saveMessage}
            isSignedIn={Boolean(user)}
            onContinueToSpeech={() => handleTabChange('speech')}
          />
        )}

        {activeTab === 'speech' && (
          <SpeechStudioSection
            draft={draft}
            user={user}
            hasGmailToken={hasGmailToken}
            onSignIn={handleSignIn}
            studentSubmissions={
              user
                ? submissions.filter((s) => s.studentId === user.uid)
                : []
            }
            onSubmissionCreated={handleSubmissionCreated}
          />
        )}

        {activeTab === 'teacher' && (
          <TeacherDeskSection
            user={user}
            isTeacher={teacherMode}
            onSignIn={handleSignIn}
            submissions={submissions}
            notebooks={teacherNotebooks}
            isLoading={isLoadingDesk}
            onRefresh={async () => {
              if (user) await loadCloudDataForUser(user);
            }}
            onFeedbackSaved={handleFeedbackSaved}
          />
        )}
      </main>

      <footer className="border-t-2 border-[#2A1B47] bg-[#FFFDF8] mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#524270]">
          <p className="font-semibold text-[#2A1B47]">
            PixelPop · Grade 5 Opinion vs. Persuasion & Persuasive Hook Workshop
          </p>
          <p>
            Linked Teacher Emails: {TEACHER_EMAILS.join(' · ')}
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <WorkshopApp />
    </ErrorBoundary>
  );
}
