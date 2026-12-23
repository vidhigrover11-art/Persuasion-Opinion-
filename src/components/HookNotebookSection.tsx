import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Save,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  AUDIENCE_CHOICES,
  DEBATE_TOPICS,
  SPOT_DIFFERENCE_PAIRS,
} from '../data/curriculum';
import { NotebookDraft, analyzeHookDrafts } from '../utils/workshopLogic';

interface HookNotebookSectionProps {
  draft: NotebookDraft;
  onUpdateDraft: (patch: Partial<NotebookDraft>) => void;
  onSaveNotebook: () => Promise<void>;
  isSaving: boolean;
  saveMessage: string | null;
  isSignedIn: boolean;
  onContinueToSpeech: () => void;
}

export const HookNotebookSection: React.FC<HookNotebookSectionProps> = ({
  draft,
  onUpdateDraft,
  onSaveNotebook,
  isSaving,
  saveMessage,
  isSignedIn,
  onContinueToSpeech,
}) => {
  const [pairAnswers, setPairAnswers] = useState<Record<string, 'A' | 'B'>>({});

  const selectedTopic =
    DEBATE_TOPICS.find((t) => t.id === draft.selectedTopicId) || DEBATE_TOPICS[0];

  const hookAnalysis = analyzeHookDrafts({
    alliteration: draft.hookAlliteration,
    figureOfSpeech: draft.hookFigureOfSpeech,
    proverb: draft.hookProverb,
  });

  const handleSelectTopic = (topicId: string) => {
    const topic = DEBATE_TOPICS.find((t) => t.id === topicId);
    if (!topic) return;
    onUpdateDraft({
      selectedTopicId: topic.id,
      targetAudience: topic.defaultAudience,
    });
  };

  const handleFillExampleUpgrade = () => {
    onUpdateDraft({
      simpleOpinion: selectedTopic.sampleOpinion,
      persuasiveClaim: selectedTopic.samplePersuasive,
      supportingReason:
        'It directly helps students feel energized, builds daily responsibility, and strengthens our school community.',
    });
  };

  return (
    <div className="space-y-10">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b-2 border-[#2A1B47] pb-6">
        <div>
          <p className="text-xs font-bold text-[#D92662]">
            Activity 2 · Pixel Hook Diary · Spot the Difference & Craft 2–3 Opening Hooks
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2A1B47] mt-1">
            Your Persuasion & Hook Diary
          </h1>
          <p className="text-sm text-[#4F3D6E] mt-2 max-w-2xl">
            Practice spotting the difference between simple opinions and persuasive claims, upgrade your own opinion for a real audience, and craft 2 to 3 catchy opening hooks using alliteration, a figure of speech, or a proverb.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onSaveNotebook}
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg pixel-btn-primary text-sm font-bold disabled:opacity-60 whitespace-nowrap"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving...' : isSignedIn ? 'Save to Cloud' : 'Save Draft'}</span>
          </button>
          <button
            type="button"
            onClick={onContinueToSpeech}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg pixel-btn-secondary text-sm font-bold whitespace-nowrap"
          >
            <span>Speech Studio</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {saveMessage && (
        <div
          role="status"
          className="px-4 py-3 rounded-lg bg-[#E9FBF4] border-2 border-[#0D7A5F] text-sm text-[#065F46] font-semibold flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{saveMessage}</span>
        </div>
      )}

      {/* Diary Page 1: Spot the Difference Fun Activity */}
      <section className="pixel-card rounded-lg p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-4 border-b-2 border-[#EFE6D8] pb-4">
          <div>
            <p className="text-xs font-bold text-[#2845C7]">Diary Page 01</p>
            <h2 className="font-display text-2xl font-bold text-[#2A1B47] mt-0.5">
              Spot the Persuasive Claim
            </h2>
          </div>
          <BookOpen className="w-5 h-5 text-[#6B5A8C] shrink-0" />
        </div>

        <p className="text-sm text-[#4F3D6E]">
          Tap whichever sentence in each pair is the <strong className="text-[#2845C7]">Persuasive Claim</strong> (not just Opinion Only).
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {SPOT_DIFFERENCE_PAIRS.map((pair) => {
            const chosen = pairAnswers[pair.id];
            const isCorrect = chosen === pair.persuasiveChoice;
            return (
              <div
                key={pair.id}
                className="p-4 rounded-lg bg-[#FFF5E4] border-2 border-[#2A1B47]/20 flex flex-col justify-between space-y-3"
              >
                <p className="text-xs font-bold text-[#6B5A8C]">{pair.label}</p>

                <div className="space-y-2.5">
                  {(['A', 'B'] as const).map((opt) => {
                    const text = opt === 'A' ? pair.sentenceA : pair.sentenceB;
                    const isPicked = chosen === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setPairAnswers((prev) => ({ ...prev, [pair.id]: opt }))
                        }
                        className={`w-full text-left p-3 rounded-lg border-2 text-xs leading-relaxed transition-colors ${
                          isPicked
                            ? isCorrect
                              ? 'bg-[#E9FBF4] border-[#0D7A5F] text-[#2A1B47] font-semibold'
                              : 'bg-[#FFF0F5] border-[#BE123C] text-[#2A1B47]'
                            : 'bg-[#FFFFFF] border-[#2A1B47]/25 text-[#4F3D6E] hover:border-[#2A1B47]'
                        }`}
                      >
                        <span className="font-bold mr-1.5">{opt}.</span>
                        “{text}”
                      </button>
                    );
                  })}
                </div>

                {chosen && (
                  <div className="pt-2 border-t border-[#E6D9C5] flex items-start gap-2 text-xs">
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-[#0D7A5F] shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-[#BE123C] shrink-0 mt-0.5" />
                    )}
                    <p className="text-[#4F3D6E] leading-relaxed">
                      <span className="font-bold">
                        {isCorrect ? 'Spot on! ' : `Sentence ${pair.persuasiveChoice} is persuasive. `}
                      </span>
                      {pair.why}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Pixel-Lined Diary Reflection */}
        <div className="pt-2">
          <label
            htmlFor="spot-difference-reflection"
            className="block text-sm font-bold text-[#2A1B47] mb-2"
          >
            In your own words: How can you tell an Opinion Only apart from a Persuasive Claim?
          </label>
          <textarea
            id="spot-difference-reflection"
            rows={3}
            maxLength={800}
            value={draft.spotDifferenceAnswer}
            onChange={(e) => onUpdateDraft({ spotDifferenceAnswer: e.target.value })}
            placeholder="Example: An opinion only tells what I like, while a persuasive claim tries to convince a specific audience with a strong reason..."
            className="w-full rounded-lg border-2 border-[#2A1B47]/35 notebook-paper px-4 py-3 text-sm text-[#2A1B47] leading-8 focus:outline-none focus:border-[#D92662] focus:ring-2 focus:ring-[#D92662]/20"
          />
        </div>
      </section>

      {/* Diary Page 2: State Your Opinion -> Upgrade to Persuasion */}
      <section className="pixel-card rounded-lg p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[#EFE6D8] pb-4">
          <div>
            <p className="text-xs font-bold text-[#D92662]">Diary Page 02</p>
            <h2 className="font-display text-2xl font-bold text-[#2A1B47] mt-0.5">
              State Your Opinion & Upgrade It to Persuasion
            </h2>
          </div>
          <button
            type="button"
            onClick={handleFillExampleUpgrade}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg pixel-btn-secondary text-xs font-bold text-[#2845C7] whitespace-nowrap self-start sm:self-auto"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Try Topic Example</span>
          </button>
        </div>

        {/* Topic Picker */}
        <div className="space-y-2.5">
          <p className="text-sm font-bold text-[#2A1B47]">
            1. Pick a Grade 5 topic for your diary and speech
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {DEBATE_TOPICS.map((topic) => {
              const isSelected = topic.id === selectedTopic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => handleSelectTopic(topic.id)}
                  className={`p-4 rounded-lg border-2 text-left transition-colors ${
                    isSelected
                      ? 'bg-[#2845C7] text-white border-[#2A1B47] shadow-[2px_2px_0_#2A1B47]'
                      : 'bg-[#FFF5E4] text-[#2A1B47] border-[#2A1B47]/25 hover:border-[#2A1B47]'
                  }`}
                >
                  <p className="text-sm font-bold leading-snug">{topic.title}</p>
                  <p
                    className={`text-xs mt-1 leading-relaxed ${
                      isSelected ? 'text-white/90' : 'text-[#524270]'
                    }`}
                  >
                    {topic.shortPrompt}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Audience Selector */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          <div className="md:col-span-4 space-y-2">
            <label
              htmlFor="target-audience-select"
              className="block text-sm font-bold text-[#2A1B47]"
            >
              2. Who is your target audience?
            </label>
            <select
              id="target-audience-select"
              value={draft.targetAudience}
              onChange={(e) => onUpdateDraft({ targetAudience: e.target.value })}
              className="w-full h-11 rounded-lg border-2 border-[#2A1B47]/40 bg-[#FFFFFF] px-3 text-sm font-medium text-[#2A1B47] focus:outline-none focus:border-[#D92662]"
            >
              {AUDIENCE_CHOICES.map((aud) => (
                <option key={aud} value={aud}>
                  {aud}
                </option>
              ))}
            </select>
            <p className="text-xs text-[#6B5A8C] leading-relaxed">
              Remember Slide 04: shape your reason around what <strong>{draft.targetAudience}</strong> cares about!
            </p>
          </div>

          <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="simple-opinion-input"
                className="block text-sm font-bold text-[#B45309] mb-1.5"
              >
                Step A: Your Simple Opinion Only
              </label>
              <textarea
                id="simple-opinion-input"
                rows={3}
                maxLength={600}
                value={draft.simpleOpinion}
                onChange={(e) => onUpdateDraft({ simpleOpinion: e.target.value })}
                placeholder={`Example: ${selectedTopic.sampleOpinion}`}
                className="w-full rounded-lg border-2 border-[#E6B84C] bg-[#FFF8DC]/75 px-3.5 py-2.5 text-sm text-[#2A1B47] focus:outline-none focus:border-[#B45309]"
              />
            </div>

            <div>
              <label
                htmlFor="persuasive-claim-input"
                className="block text-sm font-bold text-[#2845C7] mb-1.5"
              >
                Step B: Upgraded Persuasive Claim
              </label>
              <textarea
                id="persuasive-claim-input"
                rows={3}
                maxLength={800}
                value={draft.persuasiveClaim}
                onChange={(e) => onUpdateDraft({ persuasiveClaim: e.target.value })}
                placeholder={`Example: ${selectedTopic.samplePersuasive}`}
                className="w-full rounded-lg border-2 border-[#94B0F8] bg-[#EEF3FF]/75 px-3.5 py-2.5 text-sm text-[#2A1B47] focus:outline-none focus:border-[#2845C7]"
              />
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="supporting-reason-input"
            className="block text-sm font-bold text-[#2A1B47] mb-1.5"
          >
            Step C: Your Strongest Reason or Evidence (Why should {draft.targetAudience} say yes?)
          </label>
          <textarea
            id="supporting-reason-input"
            rows={2}
            maxLength={800}
            value={draft.supportingReason}
            onChange={(e) => onUpdateDraft({ supportingReason: e.target.value })}
            placeholder="Share a clear benefit, example, or classroom observation that proves your idea helps others..."
            className="w-full rounded-lg border-2 border-[#2A1B47]/35 notebook-paper px-4 py-2.5 text-sm text-[#2A1B47] leading-8 focus:outline-none focus:border-[#D92662]"
          />
        </div>
      </section>

      {/* Diary Page 3: Persuasive Hook Craft Studio (2-3 Catchy Opening Hooks) */}
      <section className="pixel-card rounded-lg p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-[#EFE6D8] pb-4">
          <div>
            <p className="text-xs font-bold text-[#0D7A5F]">
              Diary Page 03 · Goal: Craft 2–3 Catchy Opening Hooks
            </p>
            <h2 className="font-display text-2xl font-bold text-[#2A1B47] mt-0.5">
              Persuasive Hook Craft Studio
            </h2>
          </div>
          <div className="text-sm font-semibold text-[#2A1B47] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#D92662]" />
            <span className="font-mono-tabular font-bold">
              {hookAnalysis.craftedCount}/3 hooks crafted
            </span>
            <span className="text-xs text-[#524270]">
              · {hookAnalysis.meetsGoal ? 'Goal met!' : 'Write at least 2 hooks'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Hook 1: Alliteration */}
          <div className="p-5 rounded-lg bg-[#EEF3FF] border-2 border-[#B8CAFF] flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#2845C7]">Hook 1 · Alliteration</p>
              <h3 className="font-display text-xl font-bold text-[#2A1B47]">
                Repeating Starting Sounds
              </h3>
              <p className="text-xs text-[#4F3D6E] leading-relaxed">
                Tap word seeds below to drop bouncing sounds into your opening line:
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {selectedTopic.alliterationSeeds.map((word) => (
                  <button
                    key={word}
                    type="button"
                    onClick={() =>
                      onUpdateDraft({
                        hookAlliteration: draft.hookAlliteration
                          ? `${draft.hookAlliteration.trim()} ${word}`
                          : word,
                      })
                    }
                    className="px-2.5 py-1 rounded-md bg-[#FFFFFF] border-2 border-[#2A1B47]/30 text-xs font-bold text-[#2A1B47] hover:border-[#2845C7] transition-colors"
                  >
                    + {word}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="hook-alliteration-input" className="sr-only">
                Alliteration Hook
              </label>
              <textarea
                id="hook-alliteration-input"
                rows={3}
                maxLength={500}
                value={draft.hookAlliteration}
                onChange={(e) => onUpdateDraft({ hookAlliteration: e.target.value })}
                placeholder="Write a catchy alliteration opening..."
                className="w-full rounded-lg border-2 border-[#94B0F8] bg-[#FFFFFF] px-3 py-2 text-sm text-[#2A1B47] focus:outline-none focus:border-[#2845C7]"
              />
              <p
                className={`text-xs font-semibold ${
                  hookAnalysis.checklist[0].completed ? 'text-[#0D7A5F]' : 'text-[#6B5A8C]'
                }`}
              >
                {hookAnalysis.checklist[0].feedback}
              </p>
            </div>
          </div>

          {/* Hook 2: Figure of Speech */}
          <div className="p-5 rounded-lg bg-[#FFF0F5] border-2 border-[#F4B6CC] flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#D92662]">Hook 2 · Figure of Speech</p>
              <h3 className="font-display text-xl font-bold text-[#2A1B47]">
                Simile, Metaphor, or Imagery
              </h3>
              <p className="text-xs text-[#4F3D6E] leading-relaxed">
                Paint a bold picture your listener can see in their head! Need a spark?
              </p>
              <button
                type="button"
                onClick={() => onUpdateDraft({ hookFigureOfSpeech: selectedTopic.figureStarter })}
                className="text-xs font-bold text-[#D92662] hover:underline text-left"
              >
                Use starter idea for this topic →
              </button>
            </div>

            <div className="space-y-2">
              <label htmlFor="hook-figure-input" className="sr-only">
                Figure of Speech Hook
              </label>
              <textarea
                id="hook-figure-input"
                rows={3}
                maxLength={500}
                value={draft.hookFigureOfSpeech}
                onChange={(e) => onUpdateDraft({ hookFigureOfSpeech: e.target.value })}
                placeholder="Write a simile ('like/as') or metaphor opening..."
                className="w-full rounded-lg border-2 border-[#EBA0BD] bg-[#FFFFFF] px-3 py-2 text-sm text-[#2A1B47] focus:outline-none focus:border-[#D92662]"
              />
              <p
                className={`text-xs font-semibold ${
                  hookAnalysis.checklist[1].completed ? 'text-[#0D7A5F]' : 'text-[#6B5A8C]'
                }`}
              >
                {hookAnalysis.checklist[1].feedback}
              </p>
            </div>
          </div>

          {/* Hook 3: Proverb */}
          <div className="p-5 rounded-lg bg-[#E9FBF4] border-2 border-[#8EE0C7] flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#0D7A5F]">Hook 3 · Proverb</p>
              <h3 className="font-display text-xl font-bold text-[#2A1B47]">
                Timeless Wise Saying
              </h3>
              <p className="text-xs text-[#4F3D6E] leading-relaxed">
                Tap a proverb to weave it into your opening hook:
              </p>
              <div className="space-y-1.5 pt-1">
                {selectedTopic.proverbOptions.map((prov) => (
                  <button
                    key={prov}
                    type="button"
                    onClick={() =>
                      onUpdateDraft({
                        hookProverb: `They say, "${prov}" — and that is why ${selectedTopic.proverbBridge} matters for us today.`,
                      })
                    }
                    className="w-full text-left px-2.5 py-1.5 rounded-md bg-[#FFFFFF] border-2 border-[#8EE0C7] text-xs font-medium text-[#2A1B47] hover:border-[#0D7A5F] transition-colors"
                  >
                    “{prov}”
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="hook-proverb-input" className="sr-only">
                Proverb Hook
              </label>
              <textarea
                id="hook-proverb-input"
                rows={3}
                maxLength={500}
                value={draft.hookProverb}
                onChange={(e) => onUpdateDraft({ hookProverb: e.target.value })}
                placeholder="Start with a proverb and bridge it to your claim..."
                className="w-full rounded-lg border-2 border-[#8EE0C7] bg-[#FFFFFF] px-3 py-2 text-sm text-[#2A1B47] focus:outline-none focus:border-[#0D7A5F]"
              />
              <p
                className={`text-xs font-semibold ${
                  hookAnalysis.checklist[2].completed ? 'text-[#0D7A5F]' : 'text-[#6B5A8C]'
                }`}
              >
                {hookAnalysis.checklist[2].feedback}
              </p>
            </div>
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="pt-4 border-t-2 border-[#EFE6D8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[#524270]">
            Your crafted hooks and persuasive claim flow right into the Speech Studio teleprompter.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onSaveNotebook}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg pixel-btn-secondary text-sm font-bold whitespace-nowrap"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving...' : 'Save Notebook'}</span>
            </button>
            <button
              type="button"
              onClick={onContinueToSpeech}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg pixel-btn-primary text-sm font-bold whitespace-nowrap"
            >
              <span>Record Opinion Speech</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
