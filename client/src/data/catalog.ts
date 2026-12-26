export type ExperienceMode = "couple" | "friends";

export type GameCategory =
  | "All"
  | "Competitive"
  | "Cooperative"
  | "Puzzle"
  | "Romantic"
  | "Casual"
  | "Friends";

export interface GameItem {
  slug: string;
  title: string;
  shortDescription: string;
  category: Exclude<GameCategory, "All">;
  tags: Exclude<GameCategory, "All">[];
  players: string;
  duration: string;
  playable: boolean;
  multiplayerReady: boolean;
  accent: "coral" | "lavender" | "plum" | "blush" | "midnight";
  emoji: string;
  featuredOnHome?: boolean;
  instructions: string[];
  modeSupport: ExperienceMode[];
}

export const GAMES_CATALOG: GameItem[] = [
  {
    slug: "our-future-together",
    title: "Our Future Together",
    shortDescription:
      "Two hearts. One future. A seven-chapter interactive date to design your dream home, cities, adventures, and shared vision board.",
    category: "Romantic",
    tags: ["Romantic", "Cooperative", "Casual"],
    players: "2 players",
    duration: "15–25 min",
    playable: true,
    multiplayerReady: true,
    accent: "coral",
    emoji: "💖",
    featuredOnHome: true,
    instructions: [
      "Move through seven guided chapters independently inside your private room.",
      "Reveal both answers together once both partners submit each chapter.",
      "Build, customize, export, and save your combined Vision Board to NEARLI Memories.",
    ],
    modeSupport: ["couple", "friends"],
  },
  {
    slug: "would-you-rather",
    title: "Would You Rather",
    shortDescription:
      "Compare instincts with thoughtful, funny, and romantic dilemmas designed to spark real conversations.",
    category: "Romantic",
    tags: ["Romantic", "Casual", "Friends"],
    players: "2 players",
    duration: "5–15 min",
    playable: true,
    multiplayerReady: true,
    accent: "coral",
    emoji: "💭",
    featuredOnHome: true,
    instructions: [
      "Choose Couple Mode or Friends Mode deck.",
      "Read the dilemma aloud or answer silently in turn.",
      "Reveal both picks together and discuss why you chose them.",
    ],
    modeSupport: ["couple", "friends"],
  },
  {
    slug: "truth-or-dare",
    title: "Truth or Dare",
    shortDescription:
      "Playful prompts crafted for video calls — from cozy honest questions to lighthearted dares across screens.",
    category: "Casual",
    tags: ["Casual", "Romantic", "Friends"],
    players: "2 players",
    duration: "10–25 min",
    playable: true,
    multiplayerReady: true,
    accent: "plum",
    emoji: "✨",
    featuredOnHome: true,
    instructions: [
      "Pick a spice level: Warm, Playful, or Deep.",
      "Choose Truth or Dare on your turn.",
      "Complete the prompt on call, mark done, and pass the turn.",
    ],
    modeSupport: ["couple", "friends"],
  },
  {
    slug: "secret-word",
    title: "Secret Word",
    shortDescription:
      "One picks a secret word, the other guesses letter by letter before the starry connection runs out.",
    category: "Puzzle",
    tags: ["Puzzle", "Cooperative", "Friends"],
    players: "2 players",
    duration: "5–10 min",
    playable: true,
    multiplayerReady: true,
    accent: "lavender",
    emoji: "🔐",
    featuredOnHome: true,
    instructions: [
      "Either pick a built-in word or let your partner enter a custom secret word.",
      "Guess one letter at a time — 6 misses allowed.",
      "Solve the word before the lantern fades.",
    ],
    modeSupport: ["couple", "friends"],
  },
  {
    slug: "tic-tac-toe",
    title: "Tic-Tac-Toe",
    shortDescription:
      "A calm, beautifully crafted classic for quick tie-breakers between long calls.",
    category: "Competitive",
    tags: ["Competitive", "Casual", "Friends"],
    players: "2 players",
    duration: "2–5 min",
    playable: true,
    multiplayerReady: true,
    accent: "blush",
    emoji: "✦",
    featuredOnHome: true,
    instructions: [
      "Player 1 takes the Coral Ring; Player 2 takes the Plum Star.",
      "Take turns claiming an empty tile on the 3×3 grid.",
      "First to align three wins the round — scores track across rematches.",
    ],
    modeSupport: ["couple", "friends"],
  },
  {
    slug: "ludo",
    title: "Ludo",
    shortDescription:
      "Classic 15×15 board with four tokens each, colour selection, tappable 3D dice, safe stars, and real captures.",
    category: "Competitive",
    tags: ["Competitive", "Casual", "Friends"],
    players: "2 players",
    duration: "10–25 min",
    playable: true,
    multiplayerReady: true,
    accent: "coral",
    emoji: "🎲",
    featuredOnHome: true,
    instructions: [
      "Choose Red, Green, Yellow, or Blue — both players pick unique colours with 4 tokens each.",
      "Tap the 3D dice on your turn. Roll a 6 to bring a token out of base or earn a bonus roll.",
      "Tap any highlighted legal token to move it. Star & start squares are safe from capture.",
      "Exact roll required to reach the centre home. First player to bring all 4 tokens home wins!",
    ],
    modeSupport: ["couple", "friends"],
  },
  {
    slug: "dots-and-boxes",
    title: "Dots and Boxes",
    shortDescription:
      "Claim edges carefully, set subtle traps, and chain square captures together on a crisp grid.",
    category: "Puzzle",
    tags: ["Puzzle", "Competitive", "Friends"],
    players: "2 players",
    duration: "5–12 min",
    playable: true,
    multiplayerReady: true,
    accent: "midnight",
    emoji: "⊞",
    featuredOnHome: true,
    instructions: [
      "Tap any dashed edge between two dots to draw a line.",
      "Completing the fourth side of a box claims it and grants an extra turn.",
      "Whoever holds the most boxes when the grid fills wins.",
    ],
    modeSupport: ["couple", "friends"],
  },
  {
    slug: "memory-challenge",
    title: "Memory Challenge",
    shortDescription:
      "Flip matching keepsake cards and compare streaks as you clear the board together or head-to-head.",
    category: "Cooperative",
    tags: ["Cooperative", "Puzzle", "Casual"],
    players: "2 players",
    duration: "5–10 min",
    playable: true,
    multiplayerReady: true,
    accent: "lavender",
    emoji: "🃏",
    featuredOnHome: true,
    instructions: [
      "Flip two tiles on each turn to reveal their icons.",
      "Match a pair to score a point and keep your turn.",
      "Play cooperatively for fewest moves or compete for most pairs.",
    ],
    modeSupport: ["couple", "friends"],
  },
  {
    slug: "date-wheel",
    title: "Spin the Date Wheel",
    shortDescription:
      "Indecisive about tonight? Give the wheel a spin for a curated long-distance date idea.",
    category: "Romantic",
    tags: ["Romantic", "Casual"],
    players: "2 players",
    duration: "1–2 min",
    playable: true,
    multiplayerReady: true,
    accent: "coral",
    emoji: "🎡",
    featuredOnHome: true,
    instructions: [
      "Choose a vibe: Cozy Night, Playful Challenge, or Deep Talk.",
      "Spin the wheel together to land on tonight's plan.",
      "Use the spin-again button anytime or launch straight into an activity.",
    ],
    modeSupport: ["couple", "friends"],
  },
  {
    slug: "two-castles",
    title: "Two Castles",
    shortDescription:
      "Build, defend, and battle miniature keeps across a flowing river in turn-based strategy.",
    category: "Competitive",
    tags: ["Competitive", "Cooperative", "Puzzle"],
    players: "2 players",
    duration: "15–25 min",
    playable: true,
    multiplayerReady: true,
    accent: "plum",
    emoji: "🏰",
    featuredOnHome: true,
    instructions: [
      "Collect Wood, Stone, and Gold at the start of every turn.",
      "Build Castle Walls, Towers, a Resource Mill, and a River Bridge.",
      "Train Archers, Knights, and Siege Units to attack across the river.",
      "Destroy your rival's Main Keep before they crumble yours!",
    ],
    modeSupport: ["couple", "friends"],
  },
  {
    slug: "brain-duel",
    title: "Brain Duel",
    shortDescription:
      "Fast-fire trivia across film, travel, geography, and music for friendly bragging rights.",
    category: "Competitive",
    tags: ["Competitive", "Friends"],
    players: "2 players",
    duration: "8–12 min",
    playable: false,
    multiplayerReady: false,
    accent: "midnight",
    emoji: "⚡",
    featuredOnHome: true,
    instructions: ["Coming in our next multiplayer expansion release."],
    modeSupport: ["couple", "friends"],
  },
];

export interface ExploreCategory {
  id: string;
  title: string;
  description: string;
  href: string;
  countLabel: string;
  accent: string;
  tag: string;
}

export const EXPLORE_CATEGORIES: ExploreCategory[] = [
  {
    id: "play",
    title: "Play Together",
    description: "Turn-based classics, quick puzzles, and playful mini-duels built for two.",
    href: "/explore?category=All",
    countLabel: "8 playable now",
    accent: "from-[#F28B82]/25 to-[#F4DFE2]/60",
    tag: "Games",
  },
  {
    id: "talk",
    title: "Talk Together",
    description: "Deep questions, daily check-ins, and prompts that go beyond how was your day.",
    href: "/virtual-dates#question-of-the-day",
    countLabel: "Couple & Friends decks",
    accent: "from-[#C9B8F2]/35 to-[#FAF7F2]",
    tag: "Conversation",
  },
  {
    id: "memories",
    title: "Create Memories",
    description: "Photobooth frames, shared drawings, digital scrapbooks, and Open When letters.",
    href: "/memories",
    countLabel: "5 interactive tools",
    accent: "from-[#35233F]/10 to-[#C9B8F2]/25",
    tag: "Keepsakes",
  },
  {
    id: "dates",
    title: "Virtual Dates",
    description: "Spin the date wheel, plan movie nights, and turn ordinary evenings into rituals.",
    href: "/virtual-dates",
    countLabel: "Curated experiences",
    accent: "from-[#F4DFE2]/80 to-[#F28B82]/20",
    tag: "Date Nights",
  },
  {
    id: "friends",
    title: "For Friends",
    description: "Competitive streaks, hilarious dares, and low-pressure hangouts across time zones.",
    href: "/for-friends",
    countLabel: "Friends Mode",
    accent: "from-[#202033]/10 to-[#C9B8F2]/30",
    tag: "Hangouts",
  },
];

export const DATE_WHEEL_OPTIONS = {
  cozy: [
    { label: "Cook the same recipe on call", tip: "Pick a 20-minute pasta or dessert and plate it together." },
    { label: "Stargaze & voice note", tip: "Step outside at the same minute and describe what you see." },
    { label: "Watch a short film + rate it", tip: "Give it scores for soundtrack, ending, and rewatchability." },
    { label: "Build a shared playlist", tip: "Take turns adding 5 songs that remind you of each other." },
    { label: "Coffee & slow morning chat", tip: "Sync your mugs on video and share three small wishes." },
    { label: "Read one chapter aloud", tip: "Trade paragraphs from a book neither of you has read." },
  ],
  playful: [
    { label: "Draw each other blindfolded", tip: "Open Shared Drawing and reveal the masterpieces together." },
    { label: "Photobooth silly pose sprint", tip: "Take 3 themed snapshots in the NEARLI Photobooth." },
    { label: "Best-of-3 Tic-Tac-Toe", tip: "Winner picks tomorrow's morning message theme." },
    { label: "Secret Word speed round", tip: "Each pick a word related to an inside joke." },
    { label: "Accent or movie quote dare", tip: "Switch to Truth or Dare for two playful rounds each." },
    { label: "Plan a dream 48-hour trip", tip: "No budget cap — pick flights, dinners, and one wild stop." },
  ],
  deep: [
    { label: "Write an Open When letter", tip: "Seal a note for the next time either of you misses the other." },
    { label: "36-style question exchange", tip: "Answer Question of the Day and unpack every follow-up." },
    { label: "Map our favorite memories", tip: "Add three entries to your Digital Scrapbook with captions." },
    { label: "Future home mood board", tip: "Sketch the living room layout on the shared canvas." },
    { label: "Grateful for you round", tip: "Name three specific moments from the past month." },
    { label: "Set our next countdown", tip: "Update the Meeting Countdown and plan the first hour back." },
  ],
};

export interface FAQItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FAQItem[] = [
  {
    question: "Is NEARLI free to start?",
    answer:
      "Yes. Core games, Couple & Friends modes, private two-person rooms, the Photobooth, shared drawing canvas, and scrapbook tools are free to use right in your browser.",
  },
  {
    question: "Do we need an account to create a room?",
    answer:
      "No account is required for guest rooms. You can pick Couple Mode or Friends Mode, optionally add a display name, and generate a private invitation link immediately.",
  },
  {
    question: "How do private rooms work?",
    answer:
      "Each room is created with a random room code and a cryptographically generated invitation token. Access is capped strictly at two participants — a third visitor is automatically rejected.",
  },
  {
    question: "Can friends use NEARLI, or is it only for couples?",
    answer:
      "NEARLI supports two dedicated experiences: Couple Mode (romantic prompts, date wheel, countdowns, letters) and Friends Mode (competitive games, playful dares, and long-distance hangouts).",
  },
  {
    question: "Does NEARLI support live video calls?",
    answer:
      "Yes. Inside any private room, you and your partner can start a floating WebRTC video call while playing games, drawing, or spending time together.",
  },
  {
    question: "Does it work on mobile phones and tablets?",
    answer:
      "Yes. Every layout, game board, modal, and navigation menu is designed mobile-first with touch-friendly controls and zero horizontal overflow across 360px to large desktop displays.",
  },
  {
    question: "Are our photos and scrapbook notes stored on a server?",
    answer:
      "In the default local setup, Photobooth captures stay strictly on your device unless you download them, and Scrapbook notes/photos, Meeting Countdowns, and Open When Letters are saved in your browser's local storage. When connected to Supabase, data storage will follow your configured retention policies.",
  },
  {
    question: "How do I invite my partner or best friend?",
    answer:
      "Click Start Together, choose your mode, and tap Create Private Room. Share the generated link using the one-tap Copy or native Share button.",
  },
];

export interface SEOLandingPage {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  headline: string;
  intro: string;
  highlights: { title: string; body: string }[];
  recommendedGames: string[];
  ctaLabel: string;
  ctaHref: string;
  mode: ExperienceMode;
  tips: string[];
}

export const SEO_LANDING_PAGES: Record<string, SEOLandingPage> = {
  "online-games-for-couples": {
    slug: "online-games-for-couples",
    title: "Online Games for Couples",
    metaTitle: "Online Games for Couples — Play Together in a Private Room | NEARLI",
    metaDescription:
      "Discover calm, playful online games built for two. Play Would You Rather, Ludo, Secret Word, and Dots and Boxes in a private NEARLI room.",
    eyebrow: "Couple Mode",
    headline: "Online games for couples who want more than small talk.",
    intro:
      "Skip noisy gaming lobbies and ad-heavy portals. NEARLI brings thoughtful, two-player games into one warm digital room so you can laugh, compete gently, and feel close from anywhere.",
    highlights: [
      {
        title: "Made strictly for two",
        body: "Every game is balanced for a pair — no awkward matchmaking, no strangers dropping in, just your private link.",
      },
      {
        title: "Zero installation",
        body: "Open the invitation link on a phone, tablet, or laptop and start playing within seconds.",
      },
      {
        title: "Balanced vibes",
        body: "Switch effortlessly between romantic dilemmas, quick board games, and calm cooperative puzzles.",
      },
    ],
    recommendedGames: ["would-you-rather", "ludo", "secret-word", "memory-challenge"],
    ctaLabel: "Start a Couple Room",
    ctaHref: "/start?mode=couple",
    mode: "couple",
    tips: [
      "Pair a 10-minute game with a video call so you can react to each other's moves.",
      "Let the loser of Tic-Tac-Toe pick the next question from Would You Rather.",
      "End the night by snapping one frame in the shared Photobooth.",
    ],
  },
  "long-distance-relationship-games": {
    slug: "long-distance-relationship-games",
    title: "Long Distance Relationship Games",
    metaTitle: "Long Distance Relationship Games for Two | NEARLI",
    metaDescription:
      "Bridge the miles with interactive long-distance relationship games, date wheels, and shared memory tools crafted for two people.",
    eyebrow: "Long Distance",
    headline: "Turn miles between you into a ritual worth looking forward to.",
    intro:
      "When you're living in different cities or time zones, repeating the same video call gets tiring. NEARLI gives long-distance couples interactive games and shared keepsakes that make ordinary weeknights feel intentional.",
    highlights: [
      {
        title: "Time-zone friendly",
        body: "Whether you have five minutes before bed or a full Sunday afternoon, pick a game that fits the window.",
      },
      {
        title: "Beyond games",
        body: "Pair matches with a live Meeting Countdown, Open When Letters, and your own digital scrapbook.",
      },
      {
        title: "Cozy visual world",
        body: "Designed to feel like a calm shared living room rather than a cluttered arcade site.",
      },
    ],
    recommendedGames: ["truth-or-dare", "dots-and-boxes", "date-wheel", "would-you-rather"],
    ctaLabel: "Create Your Private Room",
    ctaHref: "/start?mode=couple",
    mode: "couple",
    tips: [
      "Schedule one weekly game night as a recurring anchor in both calendars.",
      "Use the Date Wheel when neither of you wants to spend 20 minutes deciding.",
      "Write an Open When letter right after a great call so the feeling lasts.",
    ],
  },
  "virtual-date-ideas": {
    slug: "virtual-date-ideas",
    title: "Virtual Date Ideas",
    metaTitle: "Virtual Date Ideas That Actually Feel Special | NEARLI",
    metaDescription:
      "Spin the Date Wheel, answer deep questions, sketch together, and plan memorable long-distance virtual date nights with NEARLI.",
    eyebrow: "Virtual Dates",
    headline: "Make an ordinary night across the screen feel like a real date.",
    intro:
      "Good virtual dates aren't about huge production — they're about shared curiosity and small surprises. Use NEARLI's Date Wheel, conversation decks, and creative canvases to plan something fresh tonight.",
    highlights: [
      {
        title: "Spin the Date Wheel",
        body: "Choose Cozy, Playful, or Deep mood filters and let the wheel pick tonight's plan.",
      },
      {
        title: "Creative mini-dates",
        body: "Draw portraits on the shared canvas, rate short films, or snap themed Photobooth strips.",
      },
      {
        title: "Keepsake finish",
        body: "Save favorite quotes and date photos right into your Digital Scrapbook.",
      },
    ],
    recommendedGames: ["date-wheel", "would-you-rather", "truth-or-dare", "secret-word"],
    ctaLabel: "Open Virtual Dates",
    ctaHref: "/virtual-dates",
    mode: "couple",
    tips: [
      "Set a tiny mood detail: dim the lights, pour the same drink, or pick a shared playlist.",
      "Put phones face-down except for your NEARLI session.",
      "Add one photo or note to the scrapbook before saying goodnight.",
    ],
  },
  "games-to-play-on-facetime": {
    slug: "games-to-play-on-facetime",
    title: "Games to Play on FaceTime",
    metaTitle: "Games to Play on FaceTime — Easy Browser Games for Two | NEARLI",
    metaDescription:
      "Looking for fun games to play on FaceTime or WhatsApp video? Open NEARLI side by side for instant two-player games with zero downloads.",
    eyebrow: "Video Call Ready",
    headline: "The easiest games to open while you're already on FaceTime.",
    intro:
      "Keep your video call running and open NEARLI in your browser. Every game works smoothly on mobile screens with quick turns, readable typography, and zero setup friction.",
    highlights: [
      {
        title: "No app store detours",
        body: "Share a single link in iMessage, WhatsApp, or FaceTime chat and start playing immediately.",
      },
      {
        title: "Lightweight & responsive",
        body: "Fast-loading interactions that won't freeze your phone while running a video call.",
      },
      {
        title: "Great conversation starters",
        body: "Designed so you can laugh and talk between every turn without losing focus.",
      },
    ],
    recommendedGames: ["truth-or-dare", "secret-word", "tic-tac-toe", "would-you-rather"],
    ctaLabel: "Browse Games",
    ctaHref: "/explore",
    mode: "couple",
    tips: [
      "On iOS or Android, use Picture-in-Picture so your partner's video stays visible while playing.",
      "Start with a quick Tic-Tac-Toe warm-up before jumping into Truth or Dare.",
    ],
  },
  "online-games-for-two": {
    slug: "online-games-for-two",
    title: "Online Games for Two",
    metaTitle: "Online Games for Two — Play Instantly in a Private Space | NEARLI",
    metaDescription:
      "Play classic and modern online games designed specifically for two people — couples, best friends, or siblings living apart.",
    eyebrow: "Two Players",
    headline: "Clean, ad-free online games built from the ground up for two.",
    intro:
      "Most game websites are built for huge lobbies or solo grinding. NEARLI focuses entirely on pairs — offering crisp board games, word puzzles, and social prompts in a serene interface.",
    highlights: [
      {
        title: "Instant rematches",
        body: "Score counters and quick reset buttons keep friendly rivalries flowing.",
      },
      {
        title: "Clear instructions",
        body: "Every game ships with a concise how-to-play guide so nobody has to guess the rules.",
      },
      {
        title: "Couple & Friends friendly",
        body: "Switch tone between warm romantic prompts and competitive best-friend banter.",
      },
    ],
    recommendedGames: ["dots-and-boxes", "ludo", "tic-tac-toe", "memory-challenge"],
    ctaLabel: "Explore All Games",
    ctaHref: "/explore",
    mode: "friends",
    tips: [
      "Try a mini-tournament: Tic-Tac-Toe, then Dots and Boxes, then Ludo.",
      "Use Secret Word with inside jokes or favorite movie titles for extra challenge.",
    ],
  },
  "games-for-long-distance-friends": {
    slug: "games-for-long-distance-friends",
    title: "Games for Long Distance Friends",
    metaTitle: "Games for Long Distance Friends — Hang Out Online | NEARLI",
    metaDescription:
      "Stay close with your best friend across cities or countries using NEARLI Friends Mode — competitive games, dares, and shared hangouts.",
    eyebrow: "Friends Mode",
    headline: "Keep your best friendship alive, even across different time zones.",
    intro:
      "Long-distance friendships deserve better than occasional meme drops. NEARLI Friends Mode removes the romantic prompts and focuses on competitive games, funny dares, and low-pressure catch-ups.",
    highlights: [
      {
        title: "Dedicated Friends Mode",
        body: "Filtered decks built specifically for laughs, banter, and honest life check-ins.",
      },
      {
        title: "Quick catch-up sessions",
        body: "Jump into a 10-minute Ludo sprint or Secret Word duel during a lunch break.",
      },
      {
        title: "Shared memories",
        body: "Snap silly Photobooth strips and save funny quotes in your hangout scrapbook.",
      },
    ],
    recommendedGames: ["ludo", "dots-and-boxes", "secret-word", "truth-or-dare"],
    ctaLabel: "Try Friends Mode",
    ctaHref: "/for-friends",
    mode: "friends",
    tips: [
      "Use Truth or Dare on Playful mode for unforgettable throwback stories.",
      "Track a monthly Dots and Boxes champion between you two.",
    ],
  },
  "online-photobooth-for-couples": {
    slug: "online-photobooth-for-couples",
    title: "Online Photobooth for Couples",
    metaTitle: "Online Photobooth for Couples — Browser Camera & Frames | NEARLI",
    metaDescription:
      "Capture cozy snapshots with tasteful frames, filters, and countdown timers right in your browser. Private by default with instant download.",
    eyebrow: "Memories",
    headline: "A quiet little photobooth right inside your browser.",
    intro:
      "Capture milestone nights, silly expressions, or spontaneous smiles without installing an editing app. Choose a frame, pick a warm filter, run the 3-second countdown, and download your snapshot instantly.",
    highlights: [
      {
        title: "Privacy-first camera handling",
        body: "Your camera only activates after you grant browser permission, and snapshots stay on your device unless you save them elsewhere.",
      },
      {
        title: "Curated editorial frames",
        body: "Soft ivory borders, plum film tints, warm sunset filters, and subtle date stamps.",
      },
      {
        title: "Instant PNG download",
        body: "Save high-resolution images directly to your camera roll or add them to your scrapbook.",
      },
    ],
    recommendedGames: ["date-wheel", "would-you-rather", "memory-challenge"],
    ctaLabel: "Open the Photobooth",
    ctaHref: "/memories#photobooth",
    mode: "couple",
    tips: [
      "Good window light or a warm lamp makes the film filters shine.",
      "Use the countdown timer to match poses across video call.",
    ],
  },
  "questions-for-couples": {
    slug: "questions-for-couples",
    title: "Questions for Couples",
    metaTitle: "Deep & Playful Questions for Couples | NEARLI",
    metaDescription:
      "Spark meaningful conversations with NEARLI's Question of the Day, Would You Rather decks, and romantic check-in prompts.",
    eyebrow: "Conversations",
    headline: "Questions that bring out stories you haven't heard yet.",
    intro:
      "Even couples who talk every day can fall into routine updates. Use NEARLI's dual-reveal Question of the Day and curated conversation decks to keep curiosity alive.",
    highlights: [
      {
        title: "Dual-reveal mechanic",
        body: "Both people write their answer before revealing them side by side — no copying allowed.",
      },
      {
        title: "Couple & Friends decks",
        body: "Switch tone between romantic reflections, future dreams, and funny hypotheticals.",
      },
      {
        title: "Zero pressure",
        body: "Shuffle to a new prompt whenever you want a lighter or deeper vibe.",
      },
    ],
    recommendedGames: ["would-you-rather", "truth-or-dare", "date-wheel"],
    ctaLabel: "Answer Today's Question",
    ctaHref: "/virtual-dates#question-of-the-day",
    mode: "couple",
    tips: [
      "Don't rush to the next question — ask one curious follow-up every time.",
      "Write down favorite answers inside your Digital Scrapbook.",
    ],
  },
  "long-distance-relationship-activities": {
    slug: "long-distance-relationship-activities",
    title: "Long Distance Relationship Activities",
    metaTitle: "Long Distance Relationship Activities & Shared Tools | NEARLI",
    metaDescription:
      "Explore creative long-distance relationship activities: games, shared drawing, photobooths, countdowns, and Open When letters.",
    eyebrow: "Activities",
    headline: "Thoughtful long-distance activities that go far beyond texting.",
    intro:
      "From playful five-minute sketches to sealed Open When letters for tough weeks, NEARLI turns distance into an opportunity to be intentional with your time together.",
    highlights: [
      {
        title: "Shared Drawing Canvas",
        body: "Doodle, play Pictionary, or sketch your dream apartment together with custom brush sizes and palettes.",
      },
      {
        title: "Open When Letters",
        body: "Write locked notes triggered by a future date or a personal condition.",
      },
      {
        title: "Meeting Countdown",
        body: "Watch the days, hours, and minutes shrink until you're in the same city again.",
      },
    ],
    recommendedGames: ["date-wheel", "memory-challenge", "secret-word", "would-you-rather"],
    ctaLabel: "Explore All Activities",
    ctaHref: "/explore",
    mode: "couple",
    tips: [
      "Combine one creative tool (Drawing or Photobooth) with one conversation prompt.",
      "Set a realistic Meeting Countdown even if it's just the next video-date milestone.",
    ],
  },
};
