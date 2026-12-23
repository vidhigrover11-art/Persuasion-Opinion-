import React, { useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Mail,
  Mic,
  RotateCcw,
  Send,
  Square,
  X,
} from 'lucide-react';
import {
  DEBATE_TOPICS,
  ILLUSTRATIONS,
  TEACHER_EMAILS,
} from '../data/curriculum';
import {
  StoredSubmission,
  createSpeechSubmission,
  sendSpeechEmailViaGmail,
} from '../lib/firebase';
import { NotebookDraft, formatDuration } from '../utils/workshopLogic';
import { GoogleLogoSvg } from './TopBar';

interface SpeechStudioSectionProps {
  draft: NotebookDraft;
  user: User | null;
  hasGmailToken: boolean;
  onSignIn: () => Promise<void>;
  studentSubmissions: StoredSubmission[];
  onSubmissionCreated: (sub: StoredSubmission) => void;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read audio recording.'));
    reader.readAsDataURL(blob);
  });
}

export const SpeechStudioSection: React.FC<SpeechStudioSectionProps> = ({
  draft,
  user,
  hasGmailToken,
  onSignIn,
  studentSubmissions,
  onSubmissionCreated,
}) => {
  const [speechNotes, setSpeechNotes] = useState('');
  const [selectedRecipients, setSelectedRecipients] = useState<string[]>([...TEACHER_EMAILS]);
  const [isRecording, setIsRecording] = useState(false);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioMimeType, setAudioMimeType] = useState('audio/webm');
  const [micError, setMicError] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sendSuccess, setSendSuccess] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const selectedTopic =
    DEBATE_TOPICS.find((t) => t.id === draft.selectedTopicId) || DEBATE_TOPICS[0];

  const activeHooks = [
    draft.hookAlliteration.trim(),
    draft.hookFigureOfSpeech.trim(),
    draft.hookProverb.trim(),
  ].filter(Boolean);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => undefined);
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const startRecording = async () => {
    setMicError(null);
    setSendSuccess(null);
    setSendError(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError(
        'Your browser does not support microphone recording here. You can still type your opinion speech notes and email them to your teacher.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const preferredMime =
        typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/webm')
            ? 'audio/webm'
            : 'audio/mp4';

      const recorder = new MediaRecorder(stream, { mimeType: preferredMime });
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];
      setAudioMimeType(preferredMime.split(';')[0] || 'audio/webm');

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const finalBlob = new Blob(chunksRef.current, {
          type: preferredMime.split(';')[0] || 'audio/webm',
        });
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        const url = URL.createObjectURL(finalBlob);
        setAudioBlob(finalBlob);
        setAudioUrl(url);
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
        if (audioCtxRef.current) {
          audioCtxRef.current.close().catch(() => undefined);
          audioCtxRef.current = null;
        }
        setAudioLevel(0);
      };

      try {
        const AudioContextClass = window.AudioContext;
        if (AudioContextClass) {
          const ctx = new AudioContextClass();
          audioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          const dataArr = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            analyser.getByteFrequencyData(dataArr);
            const avg =
              dataArr.reduce((acc, val) => acc + val, 0) / (dataArr.length || 1);
            setAudioLevel(Math.min(100, Math.round((avg / 128) * 100)));
            rafRef.current = window.requestAnimationFrame(tick);
          };
          tick();
        }
      } catch {
        // Optional level meter
      }

      recorder.start();
      setIsRecording(true);
      setDurationSeconds(0);
      timerRef.current = window.setInterval(() => {
        setDurationSeconds((prev) => {
          if (prev >= 299) {
            stopRecording();
            return 300;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      setMicError(
        'Microphone access was blocked or no microphone was found. Please allow microphone access in your browser bar, then try again.'
      );
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const resetRecording = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioBlob(null);
    setAudioUrl(null);
    setDurationSeconds(0);
    setSendSuccess(null);
    setSendError(null);
  };

  const toggleRecipient = (email: string) => {
    setSelectedRecipients((prev) => {
      if (prev.includes(email)) {
        if (prev.length === 1) return prev;
        return prev.filter((e) => e !== email);
      }
      return [...prev, email];
    });
  };

  const fileExtension = audioMimeType.includes('mp4') ? 'm4a' : 'webm';
  const generatedFileName = `${(user?.displayName || 'grade5-student')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')}_speech.${fileExtension}`;

  const handleOpenSendModal = () => {
    setSendError(null);
    setSendSuccess(null);

    if (!audioBlob && !draft.persuasiveClaim.trim() && !speechNotes.trim()) {
      setSendError(
        'Please record your opinion speech (or add your persuasive claim/notes) before emailing your teacher.'
      );
      return;
    }

    setShowConfirmModal(true);
  };

  const handleConfirmAndSend = async () => {
    if (!user) {
      setSendError('Please sign in with your Google account first.');
      return;
    }

    setIsSending(true);
    setSendError(null);

    try {
      const audioBase64 = audioBlob ? await blobToBase64(audioBlob) : undefined;
      const claimToSend = draft.persuasiveClaim.trim() || selectedTopic.samplePersuasive;

      await sendSpeechEmailViaGmail({
        toEmails: selectedRecipients,
        studentName: user.displayName || 'Grade 5 Student',
        studentEmail: user.email || '',
        topicTitle: selectedTopic.title,
        targetAudience: draft.targetAudience,
        persuasiveClaim: claimToSend,
        hooksUsed: activeHooks,
        speechNotes:
          speechNotes.trim() ||
          `Simple opinion: ${draft.simpleOpinion || '(not entered)'}\nSupporting reason: ${draft.supportingReason || '(not entered)'}`,
        durationSeconds,
        audioBase64,
        audioMimeType,
        audioFileName: generatedFileName,
      });

      const saved = await createSpeechSubmission(user, {
        topicTitle: selectedTopic.title,
        targetAudience: draft.targetAudience,
        persuasiveClaim: claimToSend,
        hooksUsed: activeHooks,
        speechNotes: speechNotes.trim() || draft.supportingReason.trim(),
        durationSeconds,
        audioFileName: audioBlob ? generatedFileName : 'written-speech-only.txt',
        sentToEmails: selectedRecipients,
        sentViaGmail: true,
      });

      onSubmissionCreated(saved);
      setShowConfirmModal(false);
      setSendSuccess(
        `Your opinion speech was emailed to ${selectedRecipients.join(' and ')} and saved to Teacher Desk!`
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes('GMAIL_REAUTH_REQUIRED')) {
        setSendError(
          'Your Gmail send permission needs a quick refresh. Click "Sign in with Google" below and allow Gmail sending, then click Confirm again.'
        );
      } else {
        setSendError(`Could not send email right now: ${message}`);
      }
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b-2 border-[#2A1B47] pb-6">
        <div>
          <p className="text-xs font-bold text-[#D92662]">
            Activity 3 · Opinion Speech Studio · Record & Email to Teacher
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2A1B47] mt-1">
            Record Your Persuasive Speech
          </h1>
          <p className="text-sm text-[#4F3D6E] mt-2 max-w-2xl">
            Read your catchy persuasive hook and claim into the studio microphone, listen back to make sure you sound confident, and email your recording directly to your teacher.
          </p>
        </div>
        <div className="text-xs text-[#524270] shrink-0">
          <span className="font-bold text-[#2A1B47]">Teacher Inbox:</span>{' '}
          {TEACHER_EMAILS.join(' · ')}
        </div>
      </div>

      {/* Main 2-Column Speech Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Teleprompter Cue Card */}
        <div className="lg:col-span-6 pixel-card rounded-lg p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3 border-b-2 border-[#EFE6D8] pb-3">
              <div>
                <p className="text-xs font-bold text-[#2845C7]">Speech Teleprompter</p>
                <h2 className="font-display text-2xl font-bold text-[#2A1B47] mt-0.5">
                  {selectedTopic.title}
                </h2>
              </div>
              <span className="text-xs font-semibold text-[#6B5A8C] whitespace-nowrap shrink-0 pt-1">
                For: {draft.targetAudience}
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold text-[#D92662]">
                  1. Start with your Persuasive Hook
                </p>
                {activeHooks.length > 0 ? (
                  <ul className="mt-1.5 space-y-2">
                    {activeHooks.map((hook, idx) => (
                      <li
                        key={idx}
                        className="p-3 rounded-lg bg-[#FFF0F5] border-2 border-[#F4B6CC] font-display text-lg text-[#2A1B47]"
                      >
                        “{hook}”
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-sm text-[#6B5A8C] italic">
                    Tip: Craft 2–3 hooks in your Hook Diary so they appear right here on your cue card!
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs font-bold text-[#2845C7]">
                  2. State Your Persuasive Claim & Reason
                </p>
                <div className="mt-1.5 p-4 rounded-lg bg-[#FFF5E4] border-2 border-[#2A1B47]/20 space-y-2">
                  <p className="text-sm font-semibold text-[#2A1B47] leading-relaxed">
                    {draft.persuasiveClaim.trim() || selectedTopic.samplePersuasive}
                  </p>
                  {draft.supportingReason.trim() && (
                    <p className="text-sm text-[#4F3D6E] leading-relaxed pt-2 border-t border-[#E6D9C5]">
                      {draft.supportingReason}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="speech-extra-notes"
                  className="block text-xs font-bold text-[#524270] mb-1.5"
                >
                  3. Closing Call to Action or Extra Notes (Included in Email)
                </label>
                <textarea
                  id="speech-extra-notes"
                  rows={3}
                  maxLength={1500}
                  value={speechNotes}
                  onChange={(e) => setSpeechNotes(e.target.value)}
                  placeholder="Example: Thank you for listening! Let’s vote yes this Friday and make our school brighter together."
                  className="w-full rounded-lg border-2 border-[#2A1B47]/35 notebook-paper px-3.5 py-2.5 text-sm text-[#2A1B47] leading-7 focus:outline-none focus:border-[#D92662]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Pixel Kawaii Microphone Recorder & Email Dispatch */}
        <div className="lg:col-span-6 pixel-card rounded-lg p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="aspect-[16/9] rounded-md overflow-hidden border-2 border-[#2A1B47] bg-[#FFF5E4]">
              {!imgFailed ? (
                <img
                  src={ILLUSTRATIONS.speechMicrophone}
                  alt="16-bit pixel art recording desk with a pastel strawberry-pink microphone, mint headphones, and a retro CRT sound wave monitor"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#FFF5E4]">
                  <Mic className="w-10 h-10 text-[#D92662]" />
                </div>
              )}
            </div>

            {/* Recorder Panel */}
            <div className="p-5 rounded-lg bg-[#FFF5E4] border-2 border-[#2A1B47]/25 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-[#6B5A8C]">
                    {isRecording
                      ? 'Recording your voice now...'
                      : audioBlob
                        ? 'Recording captured — ready to preview'
                        : 'Ready when you are (up to 5 minutes)'}
                  </p>
                  <p className="font-mono-tabular text-2xl font-bold text-[#2A1B47] mt-0.5">
                    {formatDuration(durationSeconds)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {!isRecording ? (
                    <button
                      type="button"
                      onClick={startRecording}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg pixel-btn-primary text-sm font-bold whitespace-nowrap"
                    >
                      <Mic className="w-4 h-4" />
                      <span>{audioBlob ? 'Record Again' : 'Record Speech'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2A1B47] text-white border-2 border-[#2A1B47] shadow-[2px_2px_0_#D92662] text-sm font-bold hover:bg-[#3C2864] transition-colors whitespace-nowrap"
                    >
                      <Square className="w-4 h-4" />
                      <span>Stop Recording</span>
                    </button>
                  )}
                </div>
              </div>

              {isRecording && (
                <div className="space-y-1">
                  <div className="h-2.5 w-full rounded bg-[#EFE6D8] border border-[#2A1B47]/30 overflow-hidden">
                    <div
                      className="h-full bg-[#D92662] transition-all duration-100"
                      style={{ width: `${Math.max(8, audioLevel)}%` }}
                    />
                  </div>
                  <p className="text-xs text-[#524270]">
                    Speak clearly and smile—your hook sounds best with energy!
                  </p>
                </div>
              )}

              {micError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-[#FFF0F5] border-2 border-[#BE123C] text-xs text-[#881337] flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{micError}</span>
                </div>
              )}

              {audioUrl && !isRecording && (
                <div className="space-y-3 pt-2 border-t border-[#E6D9C5]">
                  <audio controls src={audioUrl} className="w-full h-10" />
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <a
                      href={audioUrl}
                      download={generatedFileName}
                      className="inline-flex items-center gap-1.5 font-bold text-[#2845C7] hover:underline"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Audio Copy</span>
                    </a>
                    <button
                      type="button"
                      onClick={resetRecording}
                      className="inline-flex items-center gap-1 font-bold text-[#6B5A8C] hover:text-[#2A1B47]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Clear Recording</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Recipient Selection */}
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-[#2A1B47]">
                Send email directly to teacher:
              </p>
              <div className="flex flex-wrap gap-3">
                {TEACHER_EMAILS.map((email) => {
                  const checked = selectedRecipients.includes(email);
                  return (
                    <label
                      key={email}
                      className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border-2 text-xs font-semibold cursor-pointer transition-colors ${
                        checked
                          ? 'bg-[#EEF3FF] border-[#2845C7] text-[#2A1B47]'
                          : 'bg-[#FFFFFF] border-[#2A1B47]/25 text-[#524270]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleRecipient(email)}
                        className="accent-[#2845C7]"
                      />
                      <span>{email}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {sendError && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-[#FFF0F5] border-2 border-[#BE123C] text-xs text-[#881337] flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{sendError}</span>
              </div>
            )}

            {sendSuccess && (
              <div
                role="status"
                className="p-3.5 rounded-lg bg-[#E9FBF4] border-2 border-[#0D7A5F] text-xs text-[#065F46] font-semibold flex items-start gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{sendSuccess}</span>
              </div>
            )}
          </div>

          <div className="pt-4 border-t-2 border-[#EFE6D8] flex flex-wrap items-center justify-between gap-3">
            {!user || !hasGmailToken ? (
              <button
                type="button"
                onClick={onSignIn}
                className="gsi-material-button"
              >
                <GoogleLogoSvg />
                <span>
                  {user ? 'Reconnect Google to Send Email' : 'Sign in with Google to Send'}
                </span>
              </button>
            ) : (
              <p className="text-xs text-[#0D7A5F] font-bold inline-flex items-center gap-1.5">
                <Mail className="w-4 h-4" />
                <span>Ready to send from {user.email}</span>
              </p>
            )}

            <button
              type="button"
              onClick={handleOpenSendModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg pixel-btn-blue text-sm font-bold whitespace-nowrap ml-auto"
            >
              <Send className="w-4 h-4" />
              <span>Email Speech to Teacher</span>
            </button>
          </div>
        </div>
      </div>

      {/* Student's Past Submissions */}
      <section className="pixel-card rounded-lg p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between border-b-2 border-[#EFE6D8] pb-3">
          <h2 className="font-display text-2xl font-bold text-[#2A1B47]">
            My Sent Speeches & Teacher Feedback
          </h2>
          <span className="font-mono-tabular text-xs font-semibold text-[#6B5A8C]">
            {studentSubmissions.length} sent
          </span>
        </div>

        {!user ? (
          <p className="text-sm text-[#524270]">
            Sign in with your Google account to see your sent speeches and read encouraging feedback notes from your teacher.
          </p>
        ) : studentSubmissions.length === 0 ? (
          <p className="text-sm text-[#524270]">
            You haven’t sent a speech yet. Record your persuasive speech above and email it to your teacher!
          </p>
        ) : (
          <div className="divide-y-2 divide-[#EFE6D8]">
            {studentSubmissions.map((sub) => (
              <div key={sub.submissionId} className="py-4 first:pt-1 last:pb-0 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#2A1B47]">
                    {sub.topicTitle} · <span className="font-normal text-[#524270]">For {sub.targetAudience}</span>
                  </p>
                  <span className="text-xs font-bold text-[#0D7A5F]">
                    {sub.status === 'reviewed' ? 'Reviewed by Teacher' : 'Emailed to Teacher'} ·{' '}
                    <span className="font-mono-tabular">{formatDuration(sub.durationSeconds)}</span>
                  </span>
                </div>
                <p className="text-xs text-[#4F3D6E]">{sub.persuasiveClaim}</p>
                <p className="text-xs text-[#6B5A8C]">
                  Sent to: {sub.sentToEmails.join(', ')} · Attachment: {sub.audioFileName}
                </p>
                {sub.teacherNote && (
                  <div className="mt-2 p-3 rounded-lg bg-[#E9FBF4] border-2 border-[#0D7A5F] text-xs text-[#065F46]">
                    <span className="font-bold">Teacher Note: </span>
                    {sub.teacherNote}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Mandatory Explicit Confirmation Modal before Gmail Send */}
      {showConfirmModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-send-title"
          className="fixed inset-0 z-50 bg-[#2A1B47]/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="max-w-lg w-full pixel-card rounded-lg p-6 sm:p-7 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#D92662]">Confirm Email Send</p>
                <h2
                  id="confirm-send-title"
                  className="font-display text-2xl font-bold text-[#2A1B47] mt-0.5"
                >
                  Send your speech to your teacher?
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                aria-label="Close confirmation dialog"
                className="p-1.5 rounded-lg text-[#6B5A8C] hover:bg-[#FFF5E4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-lg bg-[#FFF5E4] border-2 border-[#2A1B47]/20 space-y-2 text-xs text-[#2A1B47]">
              <p>
                <span className="font-bold">From:</span>{' '}
                {user ? `${user.displayName || 'Student'} (${user.email})` : 'Sign in required'}
              </p>
              <p>
                <span className="font-bold">To:</span>{' '}
                {selectedRecipients.join(', ')}
              </p>
              <p>
                <span className="font-bold">Topic:</span> {selectedTopic.title}
              </p>
              <p>
                <span className="font-bold">Hooks included:</span>{' '}
                {activeHooks.length} crafted hook{activeHooks.length === 1 ? '' : 's'}
              </p>
              <p>
                <span className="font-bold">Audio attachment:</span>{' '}
                {audioBlob
                  ? `${generatedFileName} (${formatDuration(durationSeconds)})`
                  : 'No recording attached (will send written hooks & claim)'}
              </p>
            </div>

            {sendError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-[#FFF0F5] border-2 border-[#BE123C] text-xs text-[#881337]"
              >
                {sendError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                disabled={isSending}
                className="px-4 py-2 rounded-lg pixel-btn-secondary text-sm font-bold"
              >
                Cancel
              </button>

              {!user || !hasGmailToken ? (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="gsi-material-button"
                >
                  <GoogleLogoSvg />
                  <span>Sign in with Google First</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleConfirmAndSend}
                  disabled={isSending}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg pixel-btn-primary text-sm font-bold disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSending ? 'Sending Email...' : 'Confirm & Send Email'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
