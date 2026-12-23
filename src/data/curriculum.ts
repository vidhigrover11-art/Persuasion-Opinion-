export const TEACHER_EMAILS = [
  'vidhigrover11@gmail.com',
  'vgrover@kiitis.ac.in',
] as const;

export const ILLUSTRATIONS = {
  heroMeadow: '/src/assets/images/pixel_hero_arcade_1796795622405.jpg',
  opinionVsPersuasion: '/src/assets/images/pixel_opinion_vs_persuasion_1796795621532.jpg',
  persuasiveHooks: '/src/assets/images/pixel_persuasive_hooks_1796795623599.jpg',
  speechMicrophone: '/src/assets/images/pixel_speech_studio_1796795623828.jpg',
} as const;

export type StatementCategory = 'opinion' | 'persuasive';

export interface StorySlide {
  id: string;
  number: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  coreMeaning: string;
  elaboration: string;
  keyPoints: {
    heading: string;
    detail: string;
  }[];
  interactiveType: 'opinion-flip' | 'ingredients' | 'upgrade-lab' | 'audience-radar' | 'hook-toolbox' | 'mission-launch';
}

export const STORY_SLIDES: StorySlide[] = [
  {
    id: 'what-is-opinion',
    number: '01',
    shortTitle: 'Simple Opinion',
    title: 'What Is an Opinion Only?',
    subtitle: 'Sharing a personal taste, feeling, or preference—with no mission to change anyone’s mind.',
    image: ILLUSTRATIONS.opinionVsPersuasion,
    imageAlt: '16-bit pixel art split scene showing a student sipping a strawberry milkshake beside a pixel cat and another student presenting a poster board to classmates',
    coreMeaning: 'An opinion is a personal belief, taste, or feeling. It cannot be proved right or wrong, and it stays focused on what YOU like.',
    elaboration: 'Think of an opinion like picking your favorite boba flavor or favorite game skin. If you say, "I think strawberry milk tea is the best," you are simply sharing your vibe. You are not asking your friend to throw away their drink or asking the cafeteria to change the menu.',
    keyPoints: [
      {
        heading: 'Starts with personal taste',
        detail: 'Often uses phrases like "I like", "My favorite is", "I think it’s cool", or "I prefer".',
      },
      {
        heading: 'No target audience needed',
        detail: 'You could write it in a private sticker diary and it still makes total sense.',
      },
      {
        heading: 'No call to action',
        detail: 'It does not try to convince someone to do something, vote, or change a rule.',
      },
    ],
    interactiveType: 'opinion-flip',
  },
  {
    id: 'what-is-persuasion',
    number: '02',
    shortTitle: 'Persuasive Claim',
    title: 'What Makes It Persuasive?',
    subtitle: 'Building a convincing argument designed for a specific listener so they agree or take action.',
    image: ILLUSTRATIONS.heroMeadow,
    imageAlt: '16-bit pixel kawaii pastel arcade desk with a pink and mint mini arcade cabinet, smiling star lamp, and handheld console',
    coreMeaning: 'Persuasion takes your viewpoint and powers it up with a clear claim, a specific audience, and strong reasons so your listener wants to say YES.',
    elaboration: 'When you persuade, you step out of your own shoes and think about who is listening. Instead of just saying "I like gardens," a persuasive speaker tells the school principal: "Our school should plant a courtyard herb garden because caring for living plants boosts science learning and lowers stress."',
    keyPoints: [
      {
        heading: 'Clear Claim (What should happen)',
        detail: 'Uses purposeful action words like "should", "must", "let’s", or "needs to".',
      },
      {
        heading: 'Specific Audience (Who you’re talking to)',
        detail: 'Tailored to the person who can make it happen—like parents, classmates, or the principal.',
      },
      {
        heading: 'Strong Reason + Benefit',
        detail: 'Explains WHY it helps others, not just why you personally want it.',
      },
    ],
    interactiveType: 'ingredients',
  },
  {
    id: 'spot-the-difference',
    number: '03',
    shortTitle: 'Spot the Clues',
    title: 'Opinion vs. Persuasion: Side by Side',
    subtitle: 'See how one tiny shift turns a casual thought into a persuasive superpower.',
    image: ILLUSTRATIONS.opinionVsPersuasion,
    imageAlt: '16-bit pixel art split illustration comparing personal relaxation with persuasive classroom presentation',
    coreMeaning: 'Every persuasive claim begins as an opinion—but persuasion adds the "Who should care?" and "Why does it matter?" engine.',
    elaboration: 'Grade 5 writers often mix up sharing a preference with persuading. Use the Clue Test below: if a sentence only tells how you feel, it is Opinion Only. If it tries to move an audience with a reason or action, it is a Persuasive Claim.',
    keyPoints: [
      {
        heading: 'The "So What?" Test',
        detail: 'Opinion: "Dogs are cuter than cats." Persuasive Claim: "Our town should build a shaded dog park so pets stay safe and active."',
      },
      {
        heading: 'Tone & Purpose',
        detail: 'Opinions chat casually; persuasive arguments invite the listener to think, care, and act.',
      },
      {
        heading: 'Audience Impact',
        detail: 'Great persuaders show how their idea solves a real problem for the community.',
      },
    ],
    interactiveType: 'upgrade-lab',
  },
  {
    id: 'audience-radar',
    number: '04',
    shortTitle: 'Know Your Audience',
    title: 'Tuning Your Argument to Your Audience',
    subtitle: 'The secret to winning an argument is speaking to what YOUR listener cares about most.',
    image: ILLUSTRATIONS.heroMeadow,
    imageAlt: '16-bit pixel kawaii arcade desk overlooking pastel pixel clouds and starry sky',
    coreMeaning: 'Different audiences care about different benefits. What convinces your best friend will not always convince your principal or parents!',
    elaboration: 'Imagine you want an extra 15 minutes of outdoor recess. If you tell your classmates, talk about fun games and fresh air. If you tell your principal, talk about sharper focus in math class after movement! Tap each audience below to watch the claim transform.',
    keyPoints: [
      {
        heading: 'Principal & Teachers',
        detail: 'Care about focus, safety, kindness, teamwork, and strong learning.',
      },
      {
        heading: 'Parents & Family',
        detail: 'Care about health, responsibility, balance, and screen-time habits.',
      },
      {
        heading: 'Classmates & Friends',
        detail: 'Care about fairness, fun, creativity, and being included.',
      },
    ],
    interactiveType: 'audience-radar',
  },
  {
    id: 'persuasive-hooks',
    number: '05',
    shortTitle: 'Persuasive Hooks',
    title: 'Crafting an Unforgettable Persuasive Hook',
    subtitle: 'Grab your listener’s attention in the very first 5 seconds using three classic craft tools.',
    image: ILLUSTRATIONS.persuasiveHooks,
    imageAlt: '16-bit pixel art arcade power-up charms: a pink music cassette, a rainbow pixel heart crystal, and a wise pixel owl badge',
    coreMeaning: 'A persuasive hook is your catchy opening line. Just like the first 3 seconds of your favorite video, a great hook makes your audience stop scrolling and listen!',
    elaboration: 'Never start a speech with "Today I am going to talk about..." Instead, open with rhythm, vivid imagery, or timeless wisdom using one of our three Hook Charms: Alliteration, a Figure of Speech, or a Proverb.',
    keyPoints: [
      {
        heading: 'Alliteration (Musical Sound)',
        detail: 'Repeating the same starting consonant sound in nearby words: "Bright brains bloom when books beat boring screens."',
      },
      {
        heading: 'Figure of Speech (Vivid Picture)',
        detail: 'Using a simile, metaphor, hyperbole, or personification: "A school without a garden is a library missing its brightest chapter."',
      },
      {
        heading: 'Proverb (Timeless Wisdom)',
        detail: 'Opening with a well-known wise saying: "They say \'mighty oaks from little acorns grow\'—and our fifth-grade garden starts with one seed."',
      },
    ],
    interactiveType: 'hook-toolbox',
  },
  {
    id: 'workshop-roadmap',
    number: '06',
    shortTitle: 'Your Workshop Quest',
    title: 'Ready to Sort, Write & Speak?',
    subtitle: 'Put your new persuasive powers into action and email your recorded speech to your teacher.',
    image: ILLUSTRATIONS.speechMicrophone,
    imageAlt: '16-bit pixel art recording desk with a pastel strawberry-pink microphone, mint headphones, and a retro CRT sound wave monitor',
    coreMeaning: 'You now know the difference between an Opinion Only and a Persuasive Claim, and how to hook any audience from sentence one.',
    elaboration: 'Follow the three workshop stations below. First, test your detective eye in the Sort Studio. Next, open your Hook Diary to craft 2–3 catchy hooks and upgrade an opinion. Finally, step up to the Speech Studio microphone, record your opinion speech, and email it directly to your teacher!',
    keyPoints: [
      {
        heading: 'Station 1: Sort Studio',
        detail: 'Sort 10 real-life Grade 5 statements into Opinion Only vs. Persuasive Claim.',
      },
      {
        heading: 'Station 2: Hook Diary',
        detail: 'Spot the difference, upgrade your opinion, and craft 2–3 hooks using alliteration, a figure of speech, or a proverb.',
      },
      {
        heading: 'Station 3: Speech Studio',
        detail: 'Record your persuasive speech out loud and send it straight to your teacher’s inbox.',
      },
    ],
    interactiveType: 'mission-launch',
  },
];

export interface AudienceExample {
  audience: string;
  caresAbout: string;
  claim: string;
}

export const AUDIENCE_RADAR_EXAMPLES: AudienceExample[] = [
  {
    audience: 'School Principal',
    caresAbout: 'Better classroom focus, teamwork, and fewer playground conflicts',
    claim: 'Our school should add 15 minutes of outdoor recess because active breaks help fifth graders return to math and reading calmer and more focused.',
  },
  {
    audience: 'Parents at Home',
    caresAbout: 'Healthy habits, less screen fatigue, and good sleep',
    claim: 'Families should support longer school recess so kids get daily sunshine and fresh-air exercise instead of feeling drained after school.',
  },
  {
    audience: 'Grade 5 Classmates',
    caresAbout: 'Fair games, friendships, and time to recharge',
    claim: 'Let’s sign our class petition for extra recess so everyone actually has time to finish a full match and include new friends!',
  },
  {
    audience: 'Student Council',
    caresAbout: 'School spirit, student voice, and practical scheduling',
    claim: 'Student Council should propose a "Fresh-Air Fifteen" trial week to measure how happier, energized students improve afternoon club attendance.',
  },
];

export interface HookToolDetail {
  id: 'alliteration' | 'figure' | 'proverb';
  name: string;
  charmTitle: string;
  meaning: string;
  howItWorks: string;
  example: string;
  tip: string;
}

export const HOOK_TOOLS: HookToolDetail[] = [
  {
    id: 'alliteration',
    name: 'Alliteration',
    charmTitle: 'The 8-Bit Sound Cassette',
    meaning: 'Repeating the same beginning consonant sound in two or more nearby words.',
    howItWorks: 'The beat makes your opening sentence snappy, playful, and super easy for your audience to remember.',
    example: '"Fresh, fragrant food fuels focused fifth graders every single afternoon!"',
    tip: 'Pick 3–4 punchy words starting with the same sound (like P, B, S, or F) and read it aloud to hear the bounce.',
  },
  {
    id: 'figure',
    name: 'Figure of Speech',
    charmTitle: 'The Rainbow Pixel Heart',
    meaning: 'Creative language—like a simile ("like/as"), metaphor ("is a"), personification, or hyperbole—that paints a picture in the mind.',
    howItWorks: 'Instead of sounding plain, your words spark imagination so listeners can literally picture your idea.',
    example: '"Sitting indoors all day turns a bright classroom into a sleepy battery stuck at 5%." (Metaphor)',
    tip: 'Compare your topic to something every kid knows—like a phone battery, a glowing star, or a rollercoaster.',
  },
  {
    id: 'proverb',
    name: 'Proverb',
    charmTitle: 'The Wise Pixel Owl Badge',
    meaning: 'A short, traditional wise saying that teaches a truth people have trusted for generations.',
    howItWorks: 'Starting with shared wisdom instantly builds trust and makes adults and classmates nod along.',
    example: '"As the old proverb says, \'Actions speak louder than words\'—so let’s stop talking about recycling and build our class green bin today."',
    tip: 'Connect the proverb directly to your topic with a bridge word like "and that is why..." or "which proves..."',
  },
];

export interface SortingStatement {
  id: string;
  text: string;
  category: StatementCategory;
  contextLabel: string;
  explanation: string;
  clue: string;
}

export const SORTING_STATEMENTS: SortingStatement[] = [
  {
    id: 's1',
    text: 'Mint chocolate chip is honestly the best ice cream flavor on Earth.',
    category: 'opinion',
    contextLabel: 'Snack Talk',
    explanation: 'This only shares a personal taste preference. It does not ask anyone to take action or give a reason meant to convince an audience.',
    clue: 'Personal taste ("best flavor") with no audience or call to action.',
  },
  {
    id: 's2',
    text: 'Our school cafeteria should serve fresh fruit parfaits every Friday because nutritious snacks keep fifth graders energized for afternoon clubs.',
    category: 'persuasive',
    contextLabel: 'Cafeteria Proposal',
    explanation: 'This targets the school cafeteria with a clear "should" claim and backs it up with a real benefit for students.',
    clue: 'Uses "should" + specific audience + benefit reason.',
  },
  {
    id: 's3',
    text: 'I think building cozy cottages in Minecraft is way more relaxing than racing games.',
    category: 'opinion',
    contextLabel: 'Gaming Chat',
    explanation: 'It tells us what the speaker enjoys personally ("I think..."), without trying to convince listeners to change a rule or behavior.',
    clue: 'Starts with "I think" and shares a personal hobby preference.',
  },
  {
    id: 's4',
    text: 'Parents should allow a 30-minute creative coding break after homework because designing games builds logic and problem-solving skills.',
    category: 'persuasive',
    contextLabel: 'Family Pitch',
    explanation: 'Directly addresses parents, proposes a specific plan (30-minute break), and gives a strong reason parents care about.',
    clue: 'Named audience ("Parents") + clear request + strong reason.',
  },
  {
    id: 's5',
    text: 'Rainy afternoons are my favorite weather for reading mystery books.',
    category: 'opinion',
    contextLabel: 'Journal Entry',
    explanation: 'A lovely personal feeling! Nobody needs to be persuaded because it is just describing what the writer likes.',
    clue: 'Uses "my favorite" — pure personal feeling.',
  },
  {
    id: 's6',
    text: 'Every classroom in Grade 5 should adopt a mini herb windowsill because caring for plants teaches responsibility and brightens our study space.',
    category: 'persuasive',
    contextLabel: 'Classroom Pitch',
    explanation: 'Makes a clear recommendation for Grade 5 classrooms and supports it with two persuasive benefits.',
    clue: 'Actionable claim + two benefits for the class community.',
  },
  {
    id: 's7',
    text: 'Golden retrievers are definitely cuter than parrots.',
    category: 'opinion',
    contextLabel: 'Recess Debate',
    explanation: 'Even with the word "definitely," this is still just a personal taste judgment without an audience goal or persuasive evidence.',
    clue: 'A strong preference word ("definitely") still does not make a persuasive argument!',
  },
  {
    id: 's8',
    text: 'Let’s start a "Homework-Free Sunday" rule so students can spend quality time with family and start Monday feeling refreshed.',
    category: 'persuasive',
    contextLabel: 'Student Council',
    explanation: 'Invites action ("Let’s start...") and connects the idea to family wellbeing and Monday readiness.',
    clue: 'Call to action ("Let’s start") + persuasive reasoning.',
  },
  {
    id: 's9',
    text: 'Purple backpacks look cooler than green ones.',
    category: 'opinion',
    contextLabel: 'Hallway Chat',
    explanation: 'Pure style preference! There is no reason or audience being asked to decide or act.',
    clue: 'Style preference only — no "because" or action.',
  },
  {
    id: 's10',
    text: 'Our neighborhood library should host a Saturday comic-writing club because drawing stories motivates reluctant readers to visit every week.',
    category: 'persuasive',
    contextLabel: 'Community Letter',
    explanation: 'Targets the neighborhood library, proposes a concrete program, and shows why it helps the whole community.',
    clue: 'Specific audience (library) + concrete proposal + community benefit.',
  },
];

export interface DebateTopic {
  id: string;
  title: string;
  shortPrompt: string;
  defaultAudience: string;
  sampleOpinion: string;
  samplePersuasive: string;
  alliterationSeeds: string[];
  figureStarter: string;
  proverbBridge: string;
  proverbOptions: string[];
}

export const DEBATE_TOPICS: DebateTopic[] = [
  {
    id: 'school-garden',
    title: 'Plant a Grade 5 Butterfly & Herb Garden',
    shortPrompt: 'Convince your school to turn a sunny patch of yard into a living student garden.',
    defaultAudience: 'School Principal',
    sampleOpinion: 'I really like wildflowers and butterflies.',
    samplePersuasive: 'Our school should plant a Grade 5 butterfly and herb garden so students learn science hands-on while helping local pollinators.',
    alliterationSeeds: ['Blooming', 'bright', 'butterflies', 'bring', 'backyard', 'brilliance'],
    figureStarter: 'A schoolyard without flowers is like a storybook with blank pages—let’s color ours with a living garden!',
    proverbBridge: 'starting our Grade 5 butterfly and herb garden',
    proverbOptions: [
      'Mighty oaks from little acorns grow.',
      'You reap what you sow.',
      'Many hands make light work.',
    ],
  },
  {
    id: 'extra-recess',
    title: 'Add 15 Minutes of Outdoor Recess',
    shortPrompt: 'Persuade teachers or the principal that a longer fresh-air break makes learning stronger.',
    defaultAudience: 'Teachers & Principal',
    sampleOpinion: 'Recess is my favorite part of school.',
    samplePersuasive: 'Grade 5 should receive 15 extra minutes of outdoor recess because active play recharges our brains for afternoon focus.',
    alliterationSeeds: ['Playful', 'pauses', 'power', 'productive', 'pupils', 'peacefully'],
    figureStarter: 'Without a fresh-air break, a fifth grader’s brain is a tablet stuck on 3% battery!',
    proverbBridge: 'adding 15 extra minutes of outdoor recess',
    proverbOptions: [
      'All work and no play makes Jack a dull boy.',
      'A healthy mind lives in a healthy body.',
      'Time well spent is never wasted.',
    ],
  },
  {
    id: 'homework-free-weekends',
    title: 'Homework-Free Weekends for Grade 5',
    shortPrompt: 'Make a thoughtful case for resting, reading for joy, and spending weekend time with family.',
    defaultAudience: 'School Leadership & Parents',
    sampleOpinion: 'I hate doing math worksheets on Saturdays.',
    samplePersuasive: 'Fifth graders should enjoy homework-free weekends so we can rest, explore creative hobbies, and return Monday ready to shine.',
    alliterationSeeds: ['Restful', 'recharged', 'readers', 'return', 'ready', 'brightly'],
    figureStarter: 'Weekends are the cozy recharging stations of the school week—let’s keep them unplugged from worksheets!',
    proverbBridge: 'giving fifth graders homework-free weekends',
    proverbOptions: [
      'Rest is the best medicine.',
      'Slow and steady wins the race.',
      'Balance is the key to everything.',
    ],
  },
  {
    id: 'classroom-pet',
    title: 'Adopt a Calm Classroom Reading Pet',
    shortPrompt: 'Convince your class and teacher to care for a gentle classroom fish, turtle, or reading buddy.',
    defaultAudience: 'Homeroom Teacher',
    sampleOpinion: 'Turtles are super cute pets.',
    samplePersuasive: 'Our classroom should adopt a gentle aquatic turtle because rotating care jobs teaches teamwork, kindness, and real biology.',
    alliterationSeeds: ['Curious', 'caring', 'classmates', 'create', 'calm', 'companionship'],
    figureStarter: 'A quiet classroom pet is a tiny heartbeat of kindness right beside our reading corner.',
    proverbBridge: 'adopting a gentle classroom reading pet',
    proverbOptions: [
      'Kindness begins at home—and in the classroom.',
      'Actions speak louder than words.',
      'Little by little, a little becomes a lot.',
    ],
  },
  {
    id: 'creative-fridays',
    title: 'Screen-Free Creative Maker Fridays',
    shortPrompt: 'Pitch a weekly afternoon hour for sketching, journaling, board games, or nature crafts.',
    defaultAudience: 'Classmates & Teachers',
    sampleOpinion: 'Doing arts and crafts is fun.',
    samplePersuasive: 'Grade 5 should host Screen-Free Creative Fridays so every student gives their eyes a break and sparks original ideas with their hands.',
    alliterationSeeds: ['Clever', 'crafty', 'creators', 'conquer', 'creative', 'challenges'],
    figureStarter: 'Stepping away from glowing screens opens a sunlit window straight into our imagination.',
    proverbBridge: 'hosting Screen-Free Creative Maker Fridays',
    proverbOptions: [
      'Creativity takes courage.',
      'Where there is a will, there is a way.',
      'Practice makes progress.',
    ],
  },
  {
    id: 'eco-lunch',
    title: 'Zero-Waste Cottage Picnic Lunches',
    shortPrompt: 'Encourage your school community to replace plastic wrappers with reusable lunchboxes and compost bins.',
    defaultAudience: 'Student Council & Parents',
    sampleOpinion: 'Plastic trash looks messy.',
    samplePersuasive: 'Our cafeteria should launch Zero-Waste Picnic Wednesdays with compost bins so Grade 5 cuts trash in half and protects local wildlife.',
    alliterationSeeds: ['Green', 'guardians', 'gather', 'gently', 'guarding', 'gardens'],
    figureStarter: 'Every single-use wrapper tossed away is a stubborn weed crowding our planet’s meadow.',
    proverbBridge: 'launching zero-waste picnic lunches at school',
    proverbOptions: [
      'Waste not, want not.',
      'A stitch in time saves nine.',
      'Little drops of water make the mighty ocean.',
    ],
  },
];

export interface SpotDifferencePair {
  id: string;
  label: string;
  sentenceA: string;
  sentenceB: string;
  persuasiveChoice: 'A' | 'B';
  why: string;
}

export const SPOT_DIFFERENCE_PAIRS: SpotDifferencePair[] = [
  {
    id: 'pair-1',
    label: 'Challenge 1 · School Library',
    sentenceA: 'Graphic novels are my favorite books to read at night.',
    sentenceB: 'Our school library should order more graphic novels because visual stories help reluctant readers fall in love with reading.',
    persuasiveChoice: 'B',
    why: 'Sentence B targets the school library with a "should" proposal and a clear benefit for readers, while A only shares a personal favorite.',
  },
  {
    id: 'pair-2',
    label: 'Challenge 2 · Cycling to School',
    sentenceA: 'Our town should paint bright bike lanes near school so fifth graders can ride safely while cutting down car pollution.',
    sentenceB: 'Riding my teal bicycle around the park is super fun.',
    persuasiveChoice: 'A',
    why: 'Sentence A makes a persuasive claim directed at the town with safety and eco reasons; Sentence B only shares a fun feeling.',
  },
  {
    id: 'pair-3',
    label: 'Challenge 3 · Music During Art',
    sentenceA: 'Soft instrumental music sounds prettier than silence.',
    sentenceB: 'Playing soft acoustic music during art class helps students stay calm and spark creative focus—let’s try it this week!',
    persuasiveChoice: 'B',
    why: 'Sentence B includes a benefit ("calm and spark creative focus") and a call to action ("let’s try it this week!").',
  },
];

export const AUDIENCE_CHOICES = [
  'School Principal',
  'Teachers & Principal',
  'Parents & Family',
  'Grade 5 Classmates',
  'Student Council',
  'Community Leaders',
] as const;
