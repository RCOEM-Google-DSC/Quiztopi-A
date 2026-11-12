export interface MiniQuiz {
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface CardPosition {
  left?: string;
  right?: string;
  top?: string;
  bottom?: string;
  width: string;
  height: string;
}

export interface CardMotionItem {
  id: string;
  title: string;
  subtitle: string;
  vol: string;
  xp: number;
  tag: string;
  badge: string;
  href: string;
  bgClass: string;
  textClass: string;
  shadowColor: string;
  accentGlow: string;
  dealOrder: number;
  restingTransform: {
    rotate: number;
    scale: number;
  };
  responsiveVisibility: string;
  position: CardPosition;
  dealFrom: {
    x: string;
    y: string;
    rotate: number;
  };
  depth: number;
  miniQuiz: MiniQuiz;
}

export const DEAL_SPRING = {
  type: "spring" as const,
  stiffness: 140,
  damping: 16,
  mass: 0.9,
};

export const MOTION_TIMINGS = {
  dealStagger: 0.08,
  scalePulse: 1.04,
  headlineDelay: 0.45,
  headlineDuration: 0.85,
  headlineStagger: 0.02,
  headlineSlideDistance: 36,
  wordRollInterval: 2400,
  wordRollDuration: 600,
  maxParallax: 16,
  spotlightRadius: 500,
};

export const ROTATING_WORDS = ["code", "solve", "debug", "ship", "refactor", "ace"];

export const CARDS_DATA: CardMotionItem[] = [
  {
    id: "java",
    title: "JAVA",
    subtitle: "STREAMS & GC BARRIERS",
    vol: "VOL. 01",
    xp: 450,
    tag: "ZGC ENGINE",
    badge: "JVM",
    href: "/quizzes/drag-jvm",
    bgClass: "bg-[#dc2626]",
    textClass: "text-white",
    shadowColor: "rgba(220,38,38,0.35)",
    accentGlow: "#dc2626",
    dealOrder: 4,
    restingTransform: {
      rotate: -14,
      scale: 1,
    },
    responsiveVisibility: "block",
    position: {
      left: "clamp(0.75rem, 1.8vw, 1.5rem)",
      top: "44%",
      width: "clamp(8rem, 13vw, 12rem)",
      height: "clamp(11rem, 18vw, 16rem)",
    },
    dealFrom: {
      x: "44vw",
      y: "6vh",
      rotate: -4,
    },
    depth: 0.7,
    miniQuiz: {
      question: "Which collector uses colored pointers and load barriers?",
      options: ["ZGC", "G1GC", "ParallelGC"],
      correctAnswer: 0,
    },
  },
  {
    id: "modern-essentials",
    title: "Modern Essentials",
    subtitle: "For Developers Today",
    vol: "VOL. 02",
    xp: 550,
    tag: "GRAPH THEORY",
    badge: "O(V + E)",
    href: "/quizzes/skew-dsa",
    bgClass: "bg-white",
    textClass: "text-[#1d1d1f]",
    shadowColor: "rgba(0,0,0,0.14)",
    accentGlow: "#10b981",
    dealOrder: 3,
    restingTransform: {
      rotate: -22,
      scale: 0.98,
    },
    responsiveVisibility: "block",
    position: {
      left: "clamp(0.75rem, 1.8vw, 1.5rem)",
      bottom: "4%",
      width: "clamp(8rem, 12.5vw, 11.5rem)",
      height: "clamp(11.5rem, 18vw, 16rem)",
    },
    dealFrom: {
      x: "44vw",
      y: "-38vh",
      rotate: -8,
    },
    depth: 0.5,
    miniQuiz: {
      question: "What is the time complexity of BFS on an adjacency list?",
      options: ["O(V + E)", "O(V * E)", "O(V log V)"],
      correctAnswer: 0,
    },
  },
  {
    id: "cpp20",
    title: "C++20",
    subtitle: "ZERO-COST CONCEPTS",
    vol: "VOL. 03",
    xp: 600,
    tag: "STD::20",
    badge: "CONCEPTS",
    href: "/quizzes/repel-cpp",
    bgClass: "bg-gradient-to-tr from-[#e11d48] to-[#fb7185]",
    textClass: "text-white",
    shadowColor: "rgba(225,29,72,0.25)",
    accentGlow: "#e11d48",
    dealOrder: 0,
    restingTransform: {
      rotate: 8,
      scale: 1,
    },
    responsiveVisibility: "hidden md:block",
    position: {
      left: "20%",
      bottom: "10%",
      width: "clamp(8.5rem, 11.5vw, 10.5rem)",
      height: "clamp(11rem, 15vw, 14rem)",
    },
    dealFrom: {
      x: "28vw",
      y: "-32vh",
      rotate: 4,
    },
    depth: 0.8,
    miniQuiz: {
      question: "What does the C++20 'requires' clause enforce?",
      options: ["Compile-time concept constraints", "Runtime pointer assertions", "Dynamic type verification"],
      correctAnswer: 0,
    },
  },
  {
    id: "prism",
    title: "PRISM",
    subtitle: "SPECTRAL RUNTIME",
    vol: "VOL. 04",
    xp: 700,
    tag: "HOLOGRAPHIC",
    badge: "OPTICS",
    href: "/quizzes",
    bgClass: "bg-gradient-to-br from-[#38bdf8] via-[#a855f7] to-[#f43f5e]",
    textClass: "text-white",
    shadowColor: "rgba(168,85,247,0.3)",
    accentGlow: "#a855f7",
    dealOrder: 2,
    restingTransform: {
      rotate: 8,
      scale: 0.96,
    },
    responsiveVisibility: "hidden lg:block",
    position: {
      left: "33%",
      top: "43%",
      width: "clamp(7.5rem, 10vw, 9.5rem)",
      height: "clamp(9.5rem, 13vw, 12rem)",
    },
    dealFrom: {
      x: "10vw",
      y: "-40vh",
      rotate: 6,
    },
    depth: 0.9,
    miniQuiz: {
      question: "How does prism refraction avoid matrix stalls in WebGL?",
      options: ["Single-pass chromatic split shaders", "Multiple scene render passes", "CPU pixel projection"],
      correctAnswer: 0,
    },
  },
  {
    id: "raft",
    title: "RAFT",
    subtitle: "CONSENSUS STATE",
    vol: "VOL. 05",
    xp: 650,
    tag: "DISTRIBUTED",
    badge: "ETCD",
    href: "/quizzes/dive-systems",
    bgClass: "bg-gradient-to-t from-[#ea580c] via-[#f97316] to-[#fde047]",
    textClass: "text-white",
    shadowColor: "rgba(234,88,12,0.3)",
    accentGlow: "#f97316",
    dealOrder: 1,
    restingTransform: {
      rotate: 6,
      scale: 1,
    },
    responsiveVisibility: "hidden md:block",
    position: {
      left: "46%",
      bottom: "2%",
      width: "clamp(8rem, 11vw, 10rem)",
      height: "clamp(11rem, 14.5vw, 13.5rem)",
    },
    dealFrom: {
      x: "3vw",
      y: "-40vh",
      rotate: 2,
    },
    depth: 0.6,
    miniQuiz: {
      question: "Which RPC starts a leader election round in Raft?",
      options: ["RequestVote", "AppendEntries", "InstallSnapshot"],
      correctAnswer: 0,
    },
  },
  {
    id: "http3",
    title: "HTTP/3",
    subtitle: "QUIC MULTIPLEXING",
    vol: "VOL. 06",
    xp: 400,
    tag: "SIGNAL",
    badge: "UDP",
    href: "/quizzes/magnify-web",
    bgClass: "bg-[#09090b]",
    textClass: "text-white",
    shadowColor: "rgba(0,0,0,0.3)",
    accentGlow: "#ea580c",
    dealOrder: 6,
    restingTransform: {
      rotate: -8,
      scale: 0.98,
    },
    responsiveVisibility: "block",
    position: {
      right: "clamp(0.75rem, 1.8vw, 1.5rem)",
      top: "24%",
      width: "clamp(8rem, 12.5vw, 11.5rem)",
      height: "clamp(11.5rem, 17vw, 15.5rem)",
    },
    dealFrom: {
      x: "-44vw",
      y: "24vh",
      rotate: -6,
    },
    depth: 0.85,
    miniQuiz: {
      question: "What transport protocol underpins HTTP/3?",
      options: ["UDP via QUIC", "TCP TLS 1.3", "SCTP dual-stream"],
      correctAnswer: 0,
    },
  },
  {
    id: "rust",
    title: "RUST",
    subtitle: "LIFETIMES & ASYNC",
    vol: "VOL. 07",
    xp: 500,
    tag: "UPWARD",
    badge: "MEMORY",
    href: "/quizzes",
    bgClass: "bg-[#18181b]",
    textClass: "text-white",
    shadowColor: "rgba(0,0,0,0.25)",
    accentGlow: "#a855f7",
    dealOrder: 5,
    restingTransform: {
      rotate: 10,
      scale: 0.98,
    },
    responsiveVisibility: "hidden md:block",
    position: {
      right: "16%",
      bottom: "6%",
      width: "clamp(8rem, 11.5vw, 10.5rem)",
      height: "clamp(11rem, 15.5vw, 14.5rem)",
    },
    dealFrom: {
      x: "-30vw",
      y: "-36vh",
      rotate: 5,
    },
    depth: 0.65,
    miniQuiz: {
      question: "What core invariant does the Rust borrow checker enforce?",
      options: ["Aliasing XOR Mutability", "Reference counting cycles", "Deterministic GC mark phase"],
      correctAnswer: 0,
    },
  },
  {
    id: "system-design",
    title: "H",
    subtitle: "SYSTEM DESIGN",
    vol: "VOL. 08",
    xp: 750,
    tag: "HEURISTICS",
    badge: "H",
    href: "/quizzes",
    bgClass: "bg-white",
    textClass: "text-black",
    shadowColor: "rgba(0,0,0,0.12)",
    accentGlow: "#dc2626",
    dealOrder: 7,
    restingTransform: {
      rotate: -12,
      scale: 0.96,
    },
    responsiveVisibility: "block",
    position: {
      right: "clamp(0.75rem, 1.8vw, 1.5rem)",
      bottom: "20%",
      width: "clamp(7rem, 9.5vw, 9rem)",
      height: "clamp(9rem, 13vw, 12rem)",
    },
    dealFrom: {
      x: "-44vw",
      y: "-22vh",
      rotate: -4,
    },
    depth: 0.4,
    miniQuiz: {
      question: "Which technique prevents cache stampede under heavy load?",
      options: ["Probabilistic early expiration (XFetch)", "Zero-duration TTLs", "Synchronous DB failover"],
      correctAnswer: 0,
    },
  },
];
