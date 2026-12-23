import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Feather,
  Megaphone,
  Mic,
  Sparkles,
} from 'lucide-react';
import {
  AUDIENCE_RADAR_EXAMPLES,
  HOOK_TOOLS,
  ILLUSTRATIONS,
  STORY_SLIDES,
} from '../data/curriculum';
import { WorkshopTab } from './TopBar';

interface StorySlidesSectionProps {
  viewedSlides: number[];
  onSlideViewed: (slideIndex: number) => void;
  onNavigateTab: (tab: WorkshopTab) => void;
}

const OPINION_FLIP_CARDS = [
  {
    id: 'flip-1',
    quote: '“Strawberry boba smoothies taste way better than mango ones.”',
    reveal: 'Opinion Only — It shares personal flavor taste. No audience is asked to do anything.',
  },
  {
    id: 'flip-2',
    quote: '“Building cozy pastel rooms in Roblox is the chillest weekend hobby.”',
    reveal: 'Opinion Only — It describes what the speaker enjoys personally without making a persuasive pitch.',
  },
  {
    id: 'flip-3',
    quote: '“Pastel gel pens look way cooler than regular black pens.”',
    reveal: 'Opinion Only — Pure personal style vibe. You can love gel pens while your friend prefers markers!',
  },
];

const UPGRADE_LAB_EXAMPLES = [
  {
    topic: 'School Recess',
    opinion: 'I love hanging out outside at recess.',
    persuasive: 'Our school should extend recess by 15 minutes so fifth graders return to math class refreshed and focused.',
    shift: 'Added an audience (school), an action ("should extend"), and a benefit (sharper focus).',
  },
  {
    topic: 'Reading Time',
    opinion: 'Mystery books are super exciting to me.',
    persuasive: 'Let’s add 15 minutes of daily free-choice reading because picking our own mystery or adventure books boosts vocabulary naturally.',
    shift: 'Turned "to me" into a class invitation ("Let’s add") backed by a learning benefit.',
  },
  {
    topic: 'Classroom Plants',
    opinion: 'Mini desk plants and stickers look super cute.',
    persuasive: 'Every Grade 5 homeroom should care for a sunny herb windowsill because tending plants lowers stress and teaches real science.',
    shift: 'Connected a cute preference to a community win everyone cares about.',
  },
];

export const StorySlidesSection: React.FC<StorySlidesSectionProps> = ({
  viewedSlides,
  onSlideViewed,
  onNavigateTab,
}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [flippedCardId, setFlippedCardId] = useState<string | null>('flip-1');
  const [ingredients, setIngredients] = useState({
    claim: true,
    audience: true,
    reason: false,
  });
  const [upgradeIndex, setUpgradeIndex] = useState(0);
  const [showUpgraded, setShowUpgraded] = useState(true);
  const [audienceIndex, setAudienceIndex] = useState(0);
  const [selectedHookTool, setSelectedHookTool] = useState<'alliteration' | 'figure' | 'proverb'>('alliteration');
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});

  const slide = STORY_SLIDES[slideIndex];

  const goToSlide = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(STORY_SLIDES.length - 1, nextIdx));
    setSlideIndex(clamped);
    onSlideViewed(clamped);
  };

  const activeHookTool = HOOK_TOOLS.find((t) => t.id === selectedHookTool) || HOOK_TOOLS[0];
  const activeAudience = AUDIENCE_RADAR_EXAMPLES[audienceIndex];
  const activeUpgrade = UPGRADE_LAB_EXAMPLES[upgradeIndex];

  const buildRecipeSentence = () => {
    if (!ingredients.claim && !ingredients.audience && !ingredients.reason) {
      return '“I like butterflies and herbs.” (Opinion Only — toggle the ingredients below to power it up!)';
    }
    const parts: string[] = [];
    if (ingredients.audience) {
      parts.push('Dear Principal Rivera,');
    }
    if (ingredients.claim) {
      parts.push('our school should plant a Grade 5 courtyard herb garden');
    } else {
      parts.push('I really like courtyard herb gardens');
    }
    if (ingredients.reason) {
      parts.push('because caring for living plants strengthens science lessons and calms afternoon focus.');
    } else {
      parts.push('.');
    }
    return `“${parts.join(' ').replace(' .', '.')}”`;
  };

  const activeIngredientCount = [ingredients.claim, ingredients.audience, ingredients.reason].filter(Boolean).length;

  return (
    <div className="space-y-12">
      {/* Hero Banner: Balanced 2-Column Arcade Retro & Pixel Kawaii Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between pixel-card rounded-lg p-6 sm:p-8">
          <div>
            <p className="text-xs font-bold text-[#D92662]">
              Grade 5 English Arcade · Opinion vs. Persuasion · Persuasive Hooks
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-[#2A1B47] leading-[1.1] mt-3">
              Turn simple opinions into unforgettable persuasion
            </h1>
            <p className="mt-4 text-base text-[#4F3D6E] leading-relaxed max-w-xl">
              Explore six interactive pixel-arcade study slides, sort real-life statements in the Sort Studio, craft catchy opening hooks in your diary, and record your opinion speech straight to your teacher.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t-2 border-[#EFE6D8] flex flex-wrap items-center gap-4">
            <a
              href="#story-slide-stage"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg pixel-btn-primary text-sm font-bold whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4" />
              <span>Explore Story Slides</span>
            </a>
            <button
              type="button"
              onClick={() => onNavigateTab('sort')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg pixel-btn-secondary text-sm font-bold whitespace-nowrap shrink-0"
            >
              <span>Jump to Sort Studio</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-lg overflow-hidden pixel-card min-h-[260px] lg:min-h-[340px]">
          {!imgFailed.hero ? (
            <img
              src={ILLUSTRATIONS.heroMeadow}
              alt="16-bit pixel kawaii pastel arcade desk with a pink and mint mini arcade cabinet, smiling star lamp, and handheld console"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed((prev) => ({ ...prev, hero: true }))}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#FFF5E4] to-[#FFE4EE]">
              <BookOpen className="w-10 h-10 text-[#D92662] mb-3" />
              <p className="font-display text-lg text-[#2A1B47]">PixelPop Arcade Desk</p>
            </div>
          )}
        </div>
      </section>

      {/* Interactive Story Slide Deck Stage */}
      <section id="story-slide-stage" aria-label="Interactive lesson slides" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#6B5A8C]">
              Interactive Lesson Deck · Slide {slideIndex + 1} of {STORY_SLIDES.length} · {viewedSlides.length} of {STORY_SLIDES.length} explored
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2A1B47] mt-1">
              {slide.number}. {slide.title}
            </h2>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => goToSlide(slideIndex - 1)}
              disabled={slideIndex === 0}
              aria-label="Previous slide"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg pixel-btn-secondary text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={() => goToSlide(slideIndex + 1)}
              disabled={slideIndex === STORY_SLIDES.length - 1}
              aria-label="Next slide"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg pixel-btn-primary text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <span>Next Slide</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Slide Chapter Selector Strip */}
        <div
          role="tablist"
          aria-label="Lesson chapters"
          className="flex items-center gap-2 overflow-x-auto pb-1.5"
        >
          {STORY_SLIDES.map((item, idx) => {
            const isSelected = idx === slideIndex;
            const isViewed = viewedSlides.includes(idx);
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => goToSlide(idx)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 border-2 ${
                  isSelected
                    ? 'bg-[#2845C7] text-white border-[#2A1B47] shadow-[2px_2px_0_#2A1B47]'
                    : 'bg-[#FFFFFF] text-[#4F3D6E] border-[#2A1B47]/35 hover:border-[#2A1B47] hover:bg-[#FFF5E4]'
                }`}
              >
                <span className="font-mono-tabular opacity-85">{item.number}</span>
                <span>{item.shortTitle}</span>
                {isViewed && !isSelected && (
                  <Check className="w-3.5 h-3.5 text-[#0D7A5F]" aria-label="Viewed" />
                )}
              </button>
            );
          })}
        </div>

        {/* Main Two-Zone Educational Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Zone: Visual Meaning & Elaboration */}
          <div className="lg:col-span-6 pixel-card rounded-lg p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="aspect-[16/9] rounded-md overflow-hidden border-2 border-[#2A1B47] bg-[#FFF5E4]">
                {!imgFailed[slide.id] ? (
                  <img
                    src={slide.image}
                    alt={slide.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed((prev) => ({ ...prev, [slide.id]: true }))}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-6 text-center bg-[#FFF5E4]">
                    <p className="font-display text-base text-[#2A1B47]">{slide.title}</p>
                  </div>
                )}
              </div>

              <div>
                <p className="text-sm font-bold text-[#D92662]">Core Meaning</p>
                <p className="mt-1.5 text-base font-medium text-[#2A1B47] leading-relaxed">
                  {slide.coreMeaning}
                </p>
              </div>

              <div className="pt-4 border-t-2 border-[#EFE6D8]">
                <p className="text-sm font-bold text-[#2845C7]">Closer Look</p>
                <p className="mt-1.5 text-sm text-[#4F3D6E] leading-relaxed">
                  {slide.elaboration}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t-2 border-[#EFE6D8] grid grid-cols-1 sm:grid-cols-3 gap-4">
              {slide.keyPoints.map((kp) => (
                <div key={kp.heading} className="space-y-1">
                  <h3 className="font-sans text-xs font-bold text-[#2A1B47]">{kp.heading}</h3>
                  <p className="text-xs text-[#524270] leading-relaxed">{kp.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Zone: Slide-Specific Interactive Exploration Lab */}
          <div className="lg:col-span-6 pixel-card rounded-lg p-6 sm:p-8 flex flex-col justify-between">
            {slide.interactiveType === 'opinion-flip' && (
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-bold text-[#B45309]">
                    Interactive Check · Tap each quote to inspect why it is Opinion Only
                  </p>
                  <h3 className="font-display text-2xl font-bold text-[#2A1B47] mt-1">
                    Personal Preference Inspector
                  </h3>
                </div>

                <div className="space-y-3">
                  {OPINION_FLIP_CARDS.map((card) => {
                    const isOpen = flippedCardId === card.id;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => setFlippedCardId(isOpen ? null : card.id)}
                        aria-expanded={isOpen}
                        className={`w-full text-left p-4 rounded-lg border-2 transition-colors ${
                          isOpen
                            ? 'bg-[#FFF8DC] border-[#2A1B47]'
                            : 'bg-[#FFF9EE] border-[#D8CEBE] hover:border-[#2A1B47]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm font-semibold text-[#2A1B47]">{card.quote}</p>
                          <span className="text-xs font-bold text-[#B45309] whitespace-nowrap shrink-0">
                            {isOpen ? 'Hide Clue' : 'Check Why'}
                          </span>
                        </div>
                        {isOpen && (
                          <p className="mt-2.5 pt-2.5 border-t border-[#E6C978] text-xs text-[#78350F] leading-relaxed">
                            {card.reveal}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {slide.interactiveType === 'ingredients' && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-bold text-[#2845C7]">
                    Interactive Lab · Toggle the 3 persuasion ingredients
                  </p>
                  <h3 className="font-display text-2xl font-bold text-[#2A1B47] mt-1">
                    Persuasion Recipe Mixer
                  </h3>
                  <p className="text-xs text-[#524270] mt-1">
                    Watch what happens to the sentence as you switch each ingredient on or off.
                  </p>
                </div>

                <div className="p-5 rounded-lg bg-[#FFF5E4] border-2 border-[#2A1B47]/25 space-y-2">
                  <p className="text-xs font-bold text-[#D92662]">
                    Live Sentence · {activeIngredientCount}/3 ingredients active
                  </p>
                  <p className="font-display text-xl text-[#2A1B47] leading-snug">
                    {buildRecipeSentence()}
                  </p>
                </div>

                <div className="space-y-2.5">
                  {[
                    {
                      key: 'audience' as const,
                      title: 'Specific Audience',
                      desc: 'Names who can make a decision ("Dear Principal Rivera...")',
                    },
                    {
                      key: 'claim' as const,
                      title: 'Clear Action Claim',
                      desc: 'Uses "should" to state what you want to happen',
                    },
                    {
                      key: 'reason' as const,
                      title: 'Benefit-Focused Reason',
                      desc: 'Explains why the idea helps the whole school community',
                    },
                  ].map((ing) => {
                    const active = ingredients[ing.key];
                    return (
                      <button
                        key={ing.key}
                        type="button"
                        onClick={() =>
                          setIngredients((prev) => ({ ...prev, [ing.key]: !prev[ing.key] }))
                        }
                        aria-pressed={active}
                        className={`w-full flex items-center justify-between gap-4 p-3.5 rounded-lg border-2 text-left transition-colors ${
                          active
                            ? 'bg-[#EEF3FF] border-[#2845C7]'
                            : 'bg-[#FFFFFF] border-[#D8CEBE] hover:border-[#2A1B47]'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-bold text-[#2A1B47]">{ing.title}</p>
                          <p className="text-xs text-[#524270]">{ing.desc}</p>
                        </div>
                        <span
                          className={`text-xs font-bold whitespace-nowrap shrink-0 ${
                            active ? 'text-[#2845C7]' : 'text-[#6B5A8C]'
                          }`}
                        >
                          {active ? 'Included' : 'Add'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {slide.interactiveType === 'upgrade-lab' && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-bold text-[#D92662]">
                    Interactive Comparison · Flip between Opinion Only and Persuasive Claim
                  </p>
                  <h3 className="font-display text-2xl font-bold text-[#2A1B47] mt-1">
                    Sentence Power-Up Studio
                  </h3>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {UPGRADE_LAB_EXAMPLES.map((item, idx) => (
                    <button
                      key={item.topic}
                      type="button"
                      onClick={() => setUpgradeIndex(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap border-2 ${
                        upgradeIndex === idx
                          ? 'bg-[#2A1B47] text-white border-[#2A1B47]'
                          : 'bg-[#FFF5E4] text-[#4F3D6E] border-[#2A1B47]/30 hover:border-[#2A1B47]'
                      }`}
                    >
                      {item.topic}
                    </button>
                  ))}
                </div>

                <div className="p-1 bg-[#EFE6D8] border-2 border-[#2A1B47]/20 rounded-lg inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setShowUpgraded(false)}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap ${
                      !showUpgraded ? 'bg-[#FFFFFF] text-[#B45309] border border-[#2A1B47]/25' : 'text-[#524270]'
                    }`}
                  >
                    Opinion Only
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowUpgraded(true)}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap ${
                      showUpgraded ? 'bg-[#FFFFFF] text-[#2845C7] border border-[#2A1B47]/25' : 'text-[#524270]'
                    }`}
                  >
                    Persuasive Claim
                  </button>
                </div>

                <div
                  className={`p-5 rounded-lg border-2 ${
                    showUpgraded
                      ? 'bg-[#EEF3FF] border-[#2845C7]'
                      : 'bg-[#FFF8DC] border-[#D97706]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold">
                    {showUpgraded ? (
                      <>
                        <Megaphone className="w-4 h-4 text-[#2845C7]" />
                        <span className="text-[#2845C7]">Persuasive Claim</span>
                      </>
                    ) : (
                      <>
                        <Feather className="w-4 h-4 text-[#B45309]" />
                        <span className="text-[#B45309]">Opinion Only</span>
                      </>
                    )}
                  </div>
                  <p className="font-display text-xl text-[#2A1B47] mt-2 leading-snug">
                    “{showUpgraded ? activeUpgrade.persuasive : activeUpgrade.opinion}”
                  </p>
                  <p className="mt-3 pt-3 border-t border-black/10 text-xs text-[#4F3D6E]">
                    {showUpgraded
                      ? `What changed: ${activeUpgrade.shift}`
                      : 'Notice how this only tells how one person feels—no audience or reason yet!'}
                  </p>
                </div>
              </div>
            )}

            {slide.interactiveType === 'audience-radar' && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-bold text-[#2845C7]">
                    Interactive Audience Radar · Topic: Extra 15 Minutes of Recess
                  </p>
                  <h3 className="font-display text-2xl font-bold text-[#2A1B47] mt-1">
                    Who Are You Convincing?
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {AUDIENCE_RADAR_EXAMPLES.map((item, idx) => (
                    <button
                      key={item.audience}
                      type="button"
                      onClick={() => setAudienceIndex(idx)}
                      className={`p-3 rounded-lg border-2 text-left text-xs font-bold transition-colors ${
                        audienceIndex === idx
                          ? 'bg-[#2845C7] text-white border-[#2A1B47] shadow-[2px_2px_0_#2A1B47]'
                          : 'bg-[#FFF5E4] text-[#2A1B47] border-[#2A1B47]/30 hover:border-[#2A1B47]'
                      }`}
                    >
                      {item.audience}
                    </button>
                  ))}
                </div>

                <div className="p-5 rounded-lg bg-[#FFF9EE] border-2 border-[#2A1B47]/25 space-y-3">
                  <div>
                    <p className="text-xs font-bold text-[#2845C7]">
                      What {activeAudience.audience} cares about
                    </p>
                    <p className="text-sm text-[#4F3D6E] mt-1">{activeAudience.caresAbout}</p>
                  </div>
                  <div className="pt-3 border-t-2 border-[#EFE6D8]">
                    <p className="text-xs font-bold text-[#D92662]">Tailored Persuasive Claim</p>
                    <p className="font-display text-lg text-[#2A1B47] mt-1 leading-relaxed">
                      “{activeAudience.claim}”
                    </p>
                  </div>
                </div>
              </div>
            )}

            {slide.interactiveType === 'hook-toolbox' && (
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-bold text-[#D92662]">
                    Interactive Hook Power-Ups · Pick a technique to see how it works
                  </p>
                  <h3 className="font-display text-2xl font-bold text-[#2A1B47] mt-1">
                    Three Ways to Hook Your Audience
                  </h3>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {HOOK_TOOLS.map((tool) => (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => setSelectedHookTool(tool.id)}
                      className={`px-3 py-2.5 rounded-lg border-2 text-xs font-bold transition-colors ${
                        selectedHookTool === tool.id
                          ? 'bg-[#D92662] text-white border-[#2A1B47] shadow-[2px_2px_0_#2A1B47]'
                          : 'bg-[#FFF5E4] text-[#2A1B47] border-[#2A1B47]/30 hover:border-[#2A1B47]'
                      }`}
                    >
                      {tool.name}
                    </button>
                  ))}
                </div>

                <div className="p-5 rounded-lg bg-[#FFF9EE] border-2 border-[#2A1B47]/25 space-y-3">
                  <p className="text-xs font-bold text-[#6B5A8C]">
                    {activeHookTool.charmTitle} · {activeHookTool.name}
                  </p>
                  <p className="text-sm text-[#2A1B47] font-semibold">{activeHookTool.meaning}</p>
                  <p className="text-xs text-[#524270] leading-relaxed">{activeHookTool.howItWorks}</p>
                  <div className="pt-3 border-t-2 border-[#EFE6D8]">
                    <p className="text-xs font-bold text-[#2845C7]">Example Hook</p>
                    <p className="font-display text-lg text-[#2A1B47] mt-1">
                      {activeHookTool.example}
                    </p>
                  </div>
                  <p className="text-xs text-[#D92662] font-semibold">
                    Writer’s Tip: {activeHookTool.tip}
                  </p>
                </div>
              </div>
            )}

            {slide.interactiveType === 'mission-launch' && (
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-bold text-[#D92662]">
                    Workshop Stations · Choose where to head next
                  </p>
                  <h3 className="font-display text-2xl font-bold text-[#2A1B47] mt-1">
                    Put Your Skills Into Practice
                  </h3>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => onNavigateTab('sort')}
                    className="w-full p-4 rounded-lg bg-[#FFF9EE] border-2 border-[#2A1B47] shadow-[2px_2px_0_#2A1B47] hover:bg-[#EEF3FF] text-left flex items-center justify-between gap-4 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <Compass className="w-5 h-5 text-[#2845C7] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-[#2A1B47]">
                          1. Open Sort Studio
                        </p>
                        <p className="text-xs text-[#524270]">
                          Sort 10 Grade 5 statements into Opinion Only vs. Persuasive Claim.
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#2845C7] shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigateTab('notebook')}
                    className="w-full p-4 rounded-lg bg-[#FFF9EE] border-2 border-[#2A1B47] shadow-[2px_2px_0_#2A1B47] hover:bg-[#FFF0F5] text-left flex items-center justify-between gap-4 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <Sparkles className="w-5 h-5 text-[#D92662] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-[#2A1B47]">
                          2. Open Hook Diary
                        </p>
                        <p className="text-xs text-[#524270]">
                          Spot the difference, upgrade your opinion, and craft 2–3 catchy hooks.
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#D92662] shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigateTab('speech')}
                    className="w-full p-4 rounded-lg pixel-btn-primary text-left flex items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <Mic className="w-5 h-5 text-white mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-bold">
                          3. Record Opinion Speech & Email Teacher
                        </p>
                        <p className="text-xs text-white/90">
                          Record your persuasive speech and send it directly to your teacher’s inbox.
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-white shrink-0" />
                  </button>
                </div>
              </div>
            )}

            {/* Bottom slide footer cue */}
            <div className="mt-6 pt-4 border-t-2 border-[#EFE6D8] flex items-center justify-between text-xs text-[#6B5A8C]">
              <span>Slide {slideIndex + 1} of {STORY_SLIDES.length}</span>
              {slideIndex < STORY_SLIDES.length - 1 ? (
                <button
                  type="button"
                  onClick={() => goToSlide(slideIndex + 1)}
                  className="font-bold text-[#D92662] hover:underline inline-flex items-center gap-1"
                >
                  <span>Continue to {STORY_SLIDES[slideIndex + 1].shortTitle}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigateTab('sort')}
                  className="font-bold text-[#D92662] hover:underline inline-flex items-center gap-1"
                >
                  <span>Start Sort Studio</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
