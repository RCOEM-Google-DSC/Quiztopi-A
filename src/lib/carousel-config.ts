export interface CarouselCardData {
  id: string;
  title: string;
  subtitle: string;
  description: string;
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
  staticLeft: string;
  staticTop: string;
  finalRotation: number;
  width: string;
  height: string;
  responsiveVisibility: string;
  isMobileCard: boolean;
  depth: number;
}

const UNIFORM_CARD_WIDTH = "clamp(8.5rem, 11.5vw, 10.5rem)";
const UNIFORM_CARD_HEIGHT = "clamp(11.5rem, 15.5vw, 14.5rem)";

export const CAROUSEL_CARDS: CarouselCardData[] = [
  {
    id: "java",
    title: "JAVA",
    subtitle: "STREAMS & GC BARRIERS",
    description:
      "Covers JVM garbage collection internals, colored pointers, load barriers, and high-throughput stream pipelines.",
    vol: "VOL. 01",
    xp: 450,
    tag: "ZGC ENGINE",
    badge: "JVM",
    href: "/quizzes/drag-jvm",
    bgClass: "bg-[#46151d]",
    textClass: "text-[#f7f3e8]",
    shadowColor: "rgba(70,21,29,0.45)",
    accentGlow: "#f3cf68",
    dealOrder: 4,
    staticLeft: "8.4%",
    staticTop: "59.5%",
    finalRotation: -11,
    width: UNIFORM_CARD_WIDTH,
    height: UNIFORM_CARD_HEIGHT,
    responsiveVisibility: "block",
    isMobileCard: true,
    depth: 0.7,
  },
  {
    id: "prism",
    title: "PRISM",
    subtitle: "SPECTRAL RUNTIME",
    description:
      "Explores GPU shader pipelines, chromatic dispersion passes, and real-time rendering optimizations.",
    vol: "VOL. 04",
    xp: 700,
    tag: "HOLOGRAPHIC",
    badge: "OPTICS",
    href: "/quizzes",
    bgClass: "bg-metallic-gold",
    textClass: "text-[#0b1911]",
    shadowColor: "rgba(212,164,55,0.42)",
    accentGlow: "#f7dc84",
    dealOrder: 2,
    staticLeft: "37.8%",
    staticTop: "55.8%",
    finalRotation: 6,
    width: UNIFORM_CARD_WIDTH,
    height: UNIFORM_CARD_HEIGHT,
    responsiveVisibility: "hidden md:block",
    isMobileCard: false,
    depth: 0.9,
  },
  {
    id: "http3",
    title: "HTTP/3",
    subtitle: "QUIC MULTIPLEXING",
    description:
      "Tests your grasp of QUIC transport over UDP, zero-RTT handshakes, and modern web multiplexing.",
    vol: "VOL. 06",
    xp: 400,
    tag: "SIGNAL",
    badge: "UDP",
    href: "/quizzes/magnify-web",
    bgClass: "bg-[#0c1b14]",
    textClass: "text-[#f7f3e8]",
    shadowColor: "rgba(12,27,20,0.55)",
    accentGlow: "#f3cf68",
    dealOrder: 6,
    staticLeft: "92%",
    staticTop: "40%",
    finalRotation: -8,
    width: UNIFORM_CARD_WIDTH,
    height: UNIFORM_CARD_HEIGHT,
    responsiveVisibility: "hidden md:block",
    isMobileCard: false,
    depth: 0.85,
  },
  {
    id: "cpp20",
    title: "C++20",
    subtitle: "ZERO-COST CONCEPTS",
    description:
      "Focuses on compile-time concepts, requires clauses, ranges, and zero-overhead template abstractions.",
    vol: "VOL. 03",
    xp: 600,
    tag: "STD::20",
    badge: "CONCEPTS",
    href: "/quizzes/repel-cpp",
    bgClass: "bg-[#46151d]",
    textClass: "text-[#f7f3e8]",
    shadowColor: "rgba(70,21,29,0.45)",
    accentGlow: "#f3cf68",
    dealOrder: 0,
    staticLeft: "25.6%",
    staticTop: "76.8%",
    finalRotation: 9,
    width: UNIFORM_CARD_WIDTH,
    height: UNIFORM_CARD_HEIGHT,
    responsiveVisibility: "block",
    isMobileCard: true,
    depth: 0.8,
  },
  {
    id: "raft",
    title: "RAFT",
    subtitle: "CONSENSUS STATE",
    description:
      "Dives into distributed consensus, leader election, log replication, and fault-tolerant state machines.",
    vol: "VOL. 05",
    xp: 650,
    tag: "DISTRIBUTED",
    badge: "ETCD",
    href: "/quizzes/dive-systems",
    bgClass: "bg-metallic-gold",
    textClass: "text-[#0b1911]",
    shadowColor: "rgba(212,164,55,0.42)",
    accentGlow: "#f7dc84",
    dealOrder: 1,
    staticLeft: "51.7%",
    staticTop: "84.6%",
    finalRotation: 6,
    width: UNIFORM_CARD_WIDTH,
    height: UNIFORM_CARD_HEIGHT,
    responsiveVisibility: "block",
    isMobileCard: true,
    depth: 0.6,
  },
  {
    id: "rust",
    title: "RUST",
    subtitle: "LIFETIMES & ASYNC",
    description:
      "Challenges your understanding of ownership, borrow-checker invariants, lifetimes, and async executors.",
    vol: "VOL. 07",
    xp: 500,
    tag: "UPWARD",
    badge: "MEMORY",
    href: "/quizzes",
    bgClass: "bg-[#0c1b14]",
    textClass: "text-[#f7f3e8]",
    shadowColor: "rgba(0,0,0,0.52)",
    accentGlow: "#f3cf68",
    dealOrder: 5,
    staticLeft: "78%",
    staticTop: "80.9%",
    finalRotation: 7,
    width: UNIFORM_CARD_WIDTH,
    height: UNIFORM_CARD_HEIGHT,
    responsiveVisibility: "block",
    isMobileCard: true,
    depth: 0.65,
  },
  {
    id: "system-design",
    title: "SYS",
    subtitle: "SYSTEM DESIGN",
    description:
      "Covers caching strategies, stampede prevention, consistent hashing, and resilient distributed architectures.",
    vol: "VOL. 08",
    xp: 750,
    tag: "HEURISTICS",
    badge: "SCALE",
    href: "/quizzes",
    bgClass: "bg-[#46151d]",
    textClass: "text-[#f7f3e8]",
    shadowColor: "rgba(70,21,29,0.45)",
    accentGlow: "#f3cf68",
    dealOrder: 7,
    staticLeft: "93.7%",
    staticTop: "68.4%",
    finalRotation: -14,
    width: UNIFORM_CARD_WIDTH,
    height: UNIFORM_CARD_HEIGHT,
    responsiveVisibility: "hidden md:block",
    isMobileCard: false,
    depth: 0.4,
  },
  {
    id: "modern-essentials",
    title: "DSA",
    subtitle: "GRAPHS & TREES",
    description:
      "Explores graph traversals, shortest-path heaps, Tarjan bridges, and segment tree range queries.",
    vol: "VOL. 02",
    xp: 550,
    tag: "GRAPH THEORY",
    badge: "O(V + E)",
    href: "/quizzes/skew-dsa",
    bgClass: "bg-[#0c1b14]",
    textClass: "text-[#f7f3e8]",
    shadowColor: "rgba(12,27,20,0.5)",
    accentGlow: "#f3cf68",
    dealOrder: 3,
    staticLeft: "5.5%",
    staticTop: "83.8%",
    finalRotation: -22,
    width: UNIFORM_CARD_WIDTH,
    height: UNIFORM_CARD_HEIGHT,
    responsiveVisibility: "hidden md:block",
    isMobileCard: false,
    depth: 0.5,
  },
];
