import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Feather,
  Megaphone,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { SORTING_STATEMENTS, StatementCategory } from '../data/curriculum';
import {
  SortEvaluation,
  computeSortingSummary,
  evaluateSortAnswer,
} from '../utils/workshopLogic';

interface SortGardenSectionProps {
  answers: Record<string, StatementCategory>;
  onRecordAnswer: (statementId: string, choice: StatementCategory, bestScore: number) => void;
  onResetSort: () => void;
  onContinueToNotebook: () => void;
}

export const SortGardenSection: React.FC<SortGardenSectionProps> = ({
  answers,
  onRecordAnswer,
  onResetSort,
  onContinueToNotebook,
}) => {
  const firstUnansweredIdx = SORTING_STATEMENTS.findIndex((s) => !answers[s.id]);
  const [activeIndex, setActiveIndex] = useState(
    firstUnansweredIdx === -1 ? 0 : firstUnansweredIdx
  );
  const [lastEvaluation, setLastEvaluation] = useState<SortEvaluation | null>(null);

  const summary = computeSortingSummary(answers);
  const currentStatement = SORTING_STATEMENTS[activeIndex];
  const currentChoice = answers[currentStatement.id];

  const handleSort = (choice: StatementCategory) => {
    const evalResult = evaluateSortAnswer(currentStatement.id, choice);
    const updatedAnswers = { ...answers, [currentStatement.id]: choice };
    const updatedSummary = computeSortingSummary(updatedAnswers);
    setLastEvaluation(evalResult);
    onRecordAnswer(currentStatement.id, choice, updatedSummary.correctCount);
  };

  const handleNextCard = () => {
    setLastEvaluation(null);
    const nextUnanswered = SORTING_STATEMENTS.findIndex(
      (s, idx) => idx > activeIndex && !answers[s.id]
    );
    if (nextUnanswered !== -1) {
      setActiveIndex(nextUnanswered);
    } else if (activeIndex < SORTING_STATEMENTS.length - 1) {
      setActiveIndex(activeIndex + 1);
    }
  };

  const handleReset = () => {
    setLastEvaluation(null);
    setActiveIndex(0);
    onResetSort();
  };

  const opinionSorted = SORTING_STATEMENTS.filter((s) => answers[s.id] === 'opinion');
  const persuasiveSorted = SORTING_STATEMENTS.filter((s) => answers[s.id] === 'persuasive');

  return (
    <div className="space-y-8">
      {/* Header & Score Summary */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b-2 border-[#2A1B47] pb-6">
        <div>
          <p className="text-xs font-bold text-[#2845C7]">
            Activity 1 · Sort Studio · Opinion Only vs. Persuasive Claim
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2A1B47] mt-1">
            Sort the Statements
          </h1>
          <p className="text-sm text-[#4F3D6E] mt-2 max-w-2xl">
            Read each Grade 5 statement carefully. Decide whether the speaker is just sharing a personal preference (Opinion Only) or convincing a specific audience with a claim and reason (Persuasive Claim).
          </p>
        </div>

        <div className="flex items-center gap-6 shrink-0 text-sm">
          <div>
            <p className="text-xs font-semibold text-[#6B5A8C]">Sorted</p>
            <p className="font-mono-tabular text-lg font-bold text-[#2A1B47]">
              {summary.answeredCount}/{summary.totalCount}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-[#6B5A8C]">Correct</p>
            <p className="font-mono-tabular text-lg font-bold text-[#0D7A5F]">
              {summary.correctCount}/{summary.answeredCount || 0}
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg pixel-btn-secondary text-xs font-bold whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Sorting Card & Quick Index */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 pixel-card rounded-lg p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-4 text-xs font-semibold text-[#6B5A8C]">
            <span>
              Statement {activeIndex + 1} of {SORTING_STATEMENTS.length} · {currentStatement.contextLabel}
            </span>
            <span className="font-mono-tabular">
              Accuracy: {summary.accuracyPercent}%
            </span>
          </div>

          {/* Statement Specimen Box */}
          <div className="p-6 sm:p-8 rounded-lg bg-[#FFF5E4] border-2 border-[#2A1B47]/25">
            <p className="font-display text-2xl sm:text-[1.65rem] font-bold text-[#2A1B47] leading-snug">
              “{currentStatement.text}”
            </p>
          </div>

          {/* Two Sorting Basket Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => handleSort('opinion')}
              className={`p-5 rounded-lg border-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92662] ${
                currentChoice === 'opinion'
                  ? 'bg-[#FFF8DC] border-[#2A1B47] shadow-[3px_3px_0_#D97706]'
                  : 'bg-[#FFFFFF] border-[#2A1B47]/35 hover:bg-[#FFF8DC] hover:border-[#2A1B47]'
              }`}
            >
              <div className="flex items-center gap-2.5 text-[#B45309]">
                <Feather className="w-5 h-5 shrink-0" />
                <span className="font-display text-xl font-bold">Opinion Only</span>
              </div>
              <p className="text-xs text-[#78350F] mt-1.5 leading-relaxed">
                Personal taste, feeling, or favorite—no audience push or call to action.
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleSort('persuasive')}
              className={`p-5 rounded-lg border-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92662] ${
                currentChoice === 'persuasive'
                  ? 'bg-[#EEF3FF] border-[#2A1B47] shadow-[3px_3px_0_#2845C7]'
                  : 'bg-[#FFFFFF] border-[#2A1B47]/35 hover:bg-[#EEF3FF] hover:border-[#2A1B47]'
              }`}
            >
              <div className="flex items-center gap-2.5 text-[#2845C7]">
                <Megaphone className="w-5 h-5 shrink-0" />
                <span className="font-display text-xl font-bold">Persuasive Claim</span>
              </div>
              <p className="text-xs text-[#1E3A8A] mt-1.5 leading-relaxed">
                Aims to convince a specific audience using a clear claim and strong reason.
              </p>
            </button>
          </div>

          {/* Instant Feedback Reveal (Dual-Coded Icon + Explicit Text) */}
          {currentChoice && (
            <div
              role="status"
              className={`p-5 rounded-lg border-2 ${
                currentChoice === currentStatement.category
                  ? 'bg-[#E9FBF4] border-[#0D7A5F]'
                  : 'bg-[#FFF0F5] border-[#BE123C]'
              }`}
            >
              <div className="flex items-start gap-3">
                {currentChoice === currentStatement.category ? (
                  <CheckCircle2 className="w-5 h-5 text-[#0D7A5F] mt-0.5 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-[#BE123C] mt-0.5 shrink-0" />
                )}
                <div className="space-y-1.5 flex-1">
                  <p
                    className={`text-sm font-bold ${
                      currentChoice === currentStatement.category
                        ? 'text-[#065F46]'
                        : 'text-[#881337]'
                    }`}
                  >
                    {currentChoice === currentStatement.category
                      ? `Correct! This is ${currentStatement.category === 'opinion' ? 'Opinion Only' : 'a Persuasive Claim'}.`
                      : `Good try — this one is actually ${currentStatement.category === 'opinion' ? 'Opinion Only' : 'a Persuasive Claim'}.`}
                  </p>
                  <p className="text-sm text-[#2A1B47] leading-relaxed">
                    {lastEvaluation?.statementId === currentStatement.id
                      ? lastEvaluation.explanation
                      : currentStatement.explanation}
                  </p>
                  <p className="text-xs font-semibold text-[#524270] pt-1">
                    Detective Clue: {currentStatement.clue}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end">
                {activeIndex < SORTING_STATEMENTS.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleNextCard}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg pixel-btn-primary text-xs font-bold"
                  >
                    <span>Next Statement</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onContinueToNotebook}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg pixel-btn-primary text-xs font-bold"
                  >
                    <span>Craft Hooks in Diary</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Statement Progress Grid & Completion Summary */}
        <div className="lg:col-span-4 space-y-5">
          <div className="pixel-card rounded-lg p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#2A1B47]">
              Statement Map
            </h2>
            <div className="grid grid-cols-5 gap-2">
              {SORTING_STATEMENTS.map((stmt, idx) => {
                const chosen = answers[stmt.id];
                const isRight = chosen === stmt.category;
                const isCurrent = idx === activeIndex;
                return (
                  <button
                    key={stmt.id}
                    type="button"
                    onClick={() => {
                      setActiveIndex(idx);
                      setLastEvaluation(null);
                    }}
                    aria-label={`Statement ${idx + 1}${chosen ? (isRight ? ', correct' : ', needs review') : ', unsorted'}`}
                    className={`h-10 rounded-lg font-mono-tabular text-xs font-bold border-2 transition-colors ${
                      isCurrent
                        ? 'bg-[#D92662] text-white border-[#2A1B47] shadow-[2px_2px_0_#2A1B47]'
                        : chosen
                          ? isRight
                            ? 'bg-[#E9FBF4] text-[#065F46] border-[#0D7A5F]'
                            : 'bg-[#FFF0F5] text-[#881337] border-[#BE123C]'
                          : 'bg-[#FFF5E4] text-[#4F3D6E] border-[#2A1B47]/30 hover:border-[#2A1B47]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#6B5A8C] leading-relaxed">
              Tap any number to revisit a statement or check its detective clue again.
            </p>
          </div>

          {summary.isComplete && (
            <div className="bg-[#E9FBF4] border-2 border-[#2A1B47] shadow-[4px_4px_0_#2A1B47] rounded-lg p-6 space-y-3">
              <p className="text-xs font-bold text-[#0D7A5F]">Sort Studio Complete</p>
              <h3 className="font-display text-2xl font-bold text-[#2A1B47]">
                {summary.badgeTitle}
              </h3>
              <p className="text-sm text-[#2A1B47]">
                You sorted <span className="font-mono-tabular font-bold">{summary.correctCount} out of {summary.totalCount}</span> statements accurately ({summary.accuracyPercent}%).
              </p>
              <button
                type="button"
                onClick={onContinueToNotebook}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg pixel-btn-primary text-sm font-bold"
              >
                <span>Open Hook Diary</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sorted Baskets Review */}
      {(opinionSorted.length > 0 || persuasiveSorted.length > 0) && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="pixel-card rounded-lg p-6 space-y-3">
            <div className="flex items-center justify-between border-b-2 border-[#EFE6D8] pb-3">
              <div className="flex items-center gap-2 text-[#B45309]">
                <Feather className="w-4 h-4" />
                <h3 className="font-display text-xl font-bold text-[#2A1B47]">
                  Opinion Only Folder
                </h3>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-[#6B5A8C]">
                {opinionSorted.length} sorted
              </span>
            </div>
            {opinionSorted.length === 0 ? (
              <p className="text-xs text-[#6B5A8C]">Statements you sort as Opinion Only will appear here.</p>
            ) : (
              <ul className="space-y-2.5">
                {opinionSorted.map((s) => (
                  <li
                    key={s.id}
                    className="text-xs text-[#4F3D6E] pb-2.5 border-b border-[#EFE6D8] last:border-b-0 last:pb-0 flex items-start justify-between gap-2"
                  >
                    <span>“{s.text}”</span>
                    <span
                      className={`font-bold shrink-0 ${
                        s.category === 'opinion' ? 'text-[#0D7A5F]' : 'text-[#BE123C]'
                      }`}
                    >
                      {s.category === 'opinion' ? 'Correct' : 'Persuasive'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pixel-card rounded-lg p-6 space-y-3">
            <div className="flex items-center justify-between border-b-2 border-[#EFE6D8] pb-3">
              <div className="flex items-center gap-2 text-[#2845C7]">
                <Megaphone className="w-4 h-4" />
                <h3 className="font-display text-xl font-bold text-[#2A1B47]">
                  Persuasive Claim Folder
                </h3>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-[#6B5A8C]">
                {persuasiveSorted.length} sorted
              </span>
            </div>
            {persuasiveSorted.length === 0 ? (
              <p className="text-xs text-[#6B5A8C]">Statements you sort as Persuasive Claim will appear here.</p>
            ) : (
              <ul className="space-y-2.5">
                {persuasiveSorted.map((s) => (
                  <li
                    key={s.id}
                    className="text-xs text-[#4F3D6E] pb-2.5 border-b border-[#EFE6D8] last:border-b-0 last:pb-0 flex items-start justify-between gap-2"
                  >
                    <span>“{s.text}”</span>
                    <span
                      className={`font-bold shrink-0 ${
                        s.category === 'persuasive' ? 'text-[#0D7A5F]' : 'text-[#BE123C]'
                      }`}
                    >
                      {s.category === 'persuasive' ? 'Correct' : 'Opinion'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
