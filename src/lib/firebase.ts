import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  NotebookDraft,
  SpeechEmailParams,
  buildGmailMimeMessage,
  clampString,
  sanitizeNotebookFields,
  sanitizeSubmissionFields,
} from '../utils/workshopLogic';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const GMAIL_SEND_SCOPE = 'https://www.googleapis.com/auth/gmail.send';

const googleProvider = new GoogleAuthProvider();
googleProvider.addScope(GMAIL_SEND_SCOPE);
googleProvider.setCustomParameters({ prompt: 'select_account' });

// In-memory OAuth access token cache only (never stored in localStorage/sessionStorage)
let cachedGmailAccessToken: string | null = null;
let isSigningIn = false;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

export function subscribeToAuth(
  callback: (state: { user: User | null; hasGmailToken: boolean; ready: boolean }) => void
) {
  return onAuthStateChanged(auth, (user) => {
    if (!user) {
      cachedGmailAccessToken = null;
      callback({ user: null, hasGmailToken: false, ready: true });
      return;
    }
    if (!isSigningIn && !cachedGmailAccessToken) {
      callback({ user, hasGmailToken: false, ready: true });
      return;
    }
    callback({ user, hasGmailToken: Boolean(cachedGmailAccessToken), ready: true });
  });
}

export async function signInWithGoogleForWorkshop(): Promise<{
  user: User;
  hasGmailToken: boolean;
}> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    cachedGmailAccessToken = credential?.accessToken ?? null;
    return {
      user: result.user,
      hasGmailToken: Boolean(cachedGmailAccessToken),
    };
  } finally {
    isSigningIn = false;
  }
}

export function getCachedGmailToken(): string | null {
  return cachedGmailAccessToken;
}

export async function signOutWorkshop(): Promise<void> {
  cachedGmailAccessToken = null;
  await signOut(auth);
}

export interface StoredNotebook extends NotebookDraft {
  studentId: string;
  studentName: string;
  studentEmail: string;
  updatedAtMs?: number;
}

export interface StoredSubmission {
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
  status: 'submitted' | 'reviewed';
  teacherNote: string;
  createdAtMs?: number;
}

function timestampToMs(val: unknown): number | undefined {
  if (val instanceof Timestamp) {
    return val.toMillis();
  }
  return undefined;
}

export async function loadStudentNotebook(studentId: string): Promise<StoredNotebook | null> {
  const path = `notebooks/${studentId}`;
  try {
    const snap = await getDoc(doc(db, 'notebooks', studentId));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      studentId: String(d.studentId ?? studentId),
      studentName: String(d.studentName ?? ''),
      studentEmail: String(d.studentEmail ?? ''),
      selectedTopicId: String(d.selectedTopicId ?? 'school-garden'),
      targetAudience: String(d.targetAudience ?? 'School Principal'),
      simpleOpinion: String(d.simpleOpinion ?? ''),
      persuasiveClaim: String(d.persuasiveClaim ?? ''),
      supportingReason: String(d.supportingReason ?? ''),
      hookAlliteration: String(d.hookAlliteration ?? ''),
      hookFigureOfSpeech: String(d.hookFigureOfSpeech ?? ''),
      hookProverb: String(d.hookProverb ?? ''),
      spotDifferenceAnswer: String(d.spotDifferenceAnswer ?? ''),
      sortBestScore: Number(d.sortBestScore ?? 0),
      slidesCompleted: Number(d.slidesCompleted ?? 0),
      updatedAtMs: timestampToMs(d.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveStudentNotebook(
  user: User,
  draft: NotebookDraft
): Promise<void> {
  const path = `notebooks/${user.uid}`;
  const docRef = doc(db, 'notebooks', user.uid);
  const sanitized = sanitizeNotebookFields(
    draft,
    user.uid,
    user.displayName || 'Grade 5 Student',
    user.email || ''
  );

  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      await updateDoc(docRef, {
        studentName: sanitized.studentName,
        studentEmail: sanitized.studentEmail,
        selectedTopicId: sanitized.selectedTopicId,
        targetAudience: sanitized.targetAudience,
        simpleOpinion: sanitized.simpleOpinion,
        persuasiveClaim: sanitized.persuasiveClaim,
        supportingReason: sanitized.supportingReason,
        hookAlliteration: sanitized.hookAlliteration,
        hookFigureOfSpeech: sanitized.hookFigureOfSpeech,
        hookProverb: sanitized.hookProverb,
        spotDifferenceAnswer: sanitized.spotDifferenceAnswer,
        sortBestScore: sanitized.sortBestScore,
        slidesCompleted: sanitized.slidesCompleted,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createSpeechSubmission(
  user: User,
  params: {
    topicTitle: string;
    targetAudience: string;
    persuasiveClaim: string;
    hooksUsed: string[];
    speechNotes: string;
    durationSeconds: number;
    audioFileName: string;
    sentToEmails: string[];
    sentViaGmail: boolean;
  }
): Promise<StoredSubmission> {
  const submissionId = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `speechSubmissions/${submissionId}`;
  const sanitized = sanitizeSubmissionFields({
    submissionId,
    studentId: user.uid,
    studentName: user.displayName || 'Grade 5 Student',
    studentEmail: user.email || '',
    ...params,
  });

  try {
    await setDoc(doc(db, 'speechSubmissions', submissionId), {
      ...sanitized,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      ...sanitized,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listSpeechSubmissions(
  user: User,
  asTeacher: boolean
): Promise<StoredSubmission[]> {
  const path = 'speechSubmissions';
  try {
    const q = asTeacher
      ? query(collection(db, path), orderBy('createdAt', 'desc'), limit(50))
      : query(
          collection(db, path),
          where('studentId', '==', user.uid),
          orderBy('createdAt', 'desc'),
          limit(25)
        );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        submissionId: String(d.submissionId ?? docSnap.id),
        studentId: String(d.studentId ?? ''),
        studentName: String(d.studentName ?? 'Student'),
        studentEmail: String(d.studentEmail ?? ''),
        topicTitle: String(d.topicTitle ?? ''),
        targetAudience: String(d.targetAudience ?? ''),
        persuasiveClaim: String(d.persuasiveClaim ?? ''),
        hooksUsed: Array.isArray(d.hooksUsed) ? d.hooksUsed.map(String) : [],
        speechNotes: String(d.speechNotes ?? ''),
        durationSeconds: Number(d.durationSeconds ?? 0),
        audioFileName: String(d.audioFileName ?? ''),
        sentToEmails: Array.isArray(d.sentToEmails) ? d.sentToEmails.map(String) : [],
        sentViaGmail: Boolean(d.sentViaGmail),
        status: d.status === 'reviewed' ? 'reviewed' : 'submitted',
        teacherNote: String(d.teacherNote ?? ''),
        createdAtMs: timestampToMs(d.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listNotebooksForTeacher(): Promise<StoredNotebook[]> {
  const path = 'notebooks';
  try {
    const q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        studentId: String(d.studentId ?? docSnap.id),
        studentName: String(d.studentName ?? 'Student'),
        studentEmail: String(d.studentEmail ?? ''),
        selectedTopicId: String(d.selectedTopicId ?? 'school-garden'),
        targetAudience: String(d.targetAudience ?? ''),
        simpleOpinion: String(d.simpleOpinion ?? ''),
        persuasiveClaim: String(d.persuasiveClaim ?? ''),
        supportingReason: String(d.supportingReason ?? ''),
        hookAlliteration: String(d.hookAlliteration ?? ''),
        hookFigureOfSpeech: String(d.hookFigureOfSpeech ?? ''),
        hookProverb: String(d.hookProverb ?? ''),
        spotDifferenceAnswer: String(d.spotDifferenceAnswer ?? ''),
        sortBestScore: Number(d.sortBestScore ?? 0),
        slidesCompleted: Number(d.slidesCompleted ?? 0),
        updatedAtMs: timestampToMs(d.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveTeacherSubmissionFeedback(
  submissionId: string,
  teacherNote: string
): Promise<void> {
  const path = `speechSubmissions/${submissionId}`;
  try {
    await updateDoc(doc(db, 'speechSubmissions', submissionId), {
      status: 'reviewed',
      teacherNote: clampString(teacherNote, 600),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function sendSpeechEmailViaGmail(
  params: SpeechEmailParams
): Promise<{ messageId: string }> {
  const accessToken = getCachedGmailToken();
  if (!accessToken) {
    throw new Error('GMAIL_REAUTH_REQUIRED');
  }

  const { encodedRaw } = buildGmailMimeMessage(params);

  const response = await fetch(
    'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ raw: encodedRaw }),
    }
  );

  if (response.status === 401 || response.status === 403) {
    cachedGmailAccessToken = null;
    throw new Error('GMAIL_REAUTH_REQUIRED');
  }

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gmail send failed (${response.status}): ${errText}`);
  }

  const payload = (await response.json()) as { id?: string };
  return { messageId: payload.id || 'sent' };
}
