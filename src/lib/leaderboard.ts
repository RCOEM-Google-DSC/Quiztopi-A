import { createClient } from "@/lib/supabase/client";

export type LeaderboardRange = "today" | "week" | "all";

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  username: string;
  avatar_url?: string | null;
  total_xp: number;
  accuracy: number;
  quizzes_taken: number;
  previous_rank?: number;
  best_category?: string;
  streak?: number;
  xp_delta?: number;
}

const BASE_PLAYERS = [
  {
    user_id: "00000000-0000-0000-0000-000000000001",
    username: "Alex Rivera",
    avatar_url: null,
    best_category: "Systems & Rust",
    streak: 19,
    xpAll: 42850,
    xpWeek: 9450,
    xpToday: 2180,
    accAll: 96.4,
    accWeek: 98.1,
    accToday: 99.0,
    quizzesAll: 142,
    quizzesWeek: 31,
    quizzesToday: 7,
  },
  {
    user_id: "00000000-0000-0000-0000-000000000002",
    username: "Elena Chen",
    avatar_url: null,
    best_category: "DSA & Trees",
    streak: 14,
    xpAll: 39400,
    xpWeek: 11200,
    xpToday: 1840,
    accAll: 94.8,
    accWeek: 96.5,
    accToday: 95.0,
    quizzesAll: 128,
    quizzesWeek: 38,
    quizzesToday: 6,
  },
  {
    user_id: "00000000-0000-0000-0000-000000000003",
    username: "Marcus Vance",
    avatar_url: null,
    best_category: "Java Concurrency",
    streak: 8,
    xpAll: 36150,
    xpWeek: 7850,
    xpToday: 2450,
    accAll: 92.1,
    accWeek: 93.4,
    accToday: 97.2,
    quizzesAll: 119,
    quizzesWeek: 26,
    quizzesToday: 8,
  },
  {
    user_id: "00000000-0000-0000-0000-000000000004",
    username: "Devin K (You)",
    avatar_url: null,
    best_category: "TypeScript Deep",
    streak: 6,
    xpAll: 31200,
    xpWeek: 8900,
    xpToday: 1620,
    accAll: 91.5,
    accWeek: 94.0,
    accToday: 93.5,
    quizzesAll: 104,
    quizzesWeek: 29,
    quizzesToday: 5,
  },
  {
    user_id: "00000000-0000-0000-0000-000000000005",
    username: "Sarah Jenkins",
    avatar_url: null,
    best_category: "C++ Memory Models",
    streak: 11,
    xpAll: 28950,
    xpWeek: 6400,
    xpToday: 1290,
    accAll: 89.7,
    accWeek: 91.2,
    accToday: 90.0,
    quizzesAll: 98,
    quizzesWeek: 22,
    quizzesToday: 4,
  },
  {
    user_id: "00000000-0000-0000-0000-000000000006",
    username: "Kenji Sato",
    avatar_url: null,
    best_category: "Distributed Hash",
    streak: 5,
    xpAll: 25400,
    xpWeek: 7100,
    xpToday: 1980,
    accAll: 88.2,
    accWeek: 90.5,
    accToday: 94.0,
    quizzesAll: 89,
    quizzesWeek: 25,
    quizzesToday: 7,
  },
  {
    user_id: "00000000-0000-0000-0000-000000000007",
    username: "Amina Diallo",
    avatar_url: null,
    best_category: "SQL Indexing & Query",
    streak: 12,
    xpAll: 23150,
    xpWeek: 5600,
    xpToday: 1120,
    accAll: 93.0,
    accWeek: 94.2,
    accToday: 92.5,
    quizzesAll: 81,
    quizzesWeek: 19,
    quizzesToday: 4,
  },
  {
    user_id: "00000000-0000-0000-0000-000000000008",
    username: "Lucas Moreau",
    avatar_url: null,
    best_category: "Network Protocols",
    streak: 4,
    xpAll: 21800,
    xpWeek: 4900,
    xpToday: 890,
    accAll: 87.4,
    accWeek: 88.9,
    accToday: 86.0,
    quizzesAll: 76,
    quizzesWeek: 17,
    quizzesToday: 3,
  },
  {
    user_id: "00000000-0000-0000-0000-000000000009",
    username: "Priya Patel",
    avatar_url: null,
    best_category: "Dynamic Programming",
    streak: 15,
    xpAll: 19650,
    xpWeek: 6300,
    xpToday: 1540,
    accAll: 95.1,
    accWeek: 96.8,
    accToday: 97.0,
    quizzesAll: 69,
    quizzesWeek: 21,
    quizzesToday: 5,
  },
  {
    user_id: "00000000-0000-0000-0000-000000000010",
    username: "Liam O'Connor",
    avatar_url: null,
    best_category: "Linux Kernel Internals",
    streak: 3,
    xpAll: 17900,
    xpWeek: 3800,
    xpToday: 720,
    accAll: 85.6,
    accWeek: 86.4,
    accToday: 84.0,
    quizzesAll: 62,
    quizzesWeek: 13,
    quizzesToday: 2,
  },
  {
    user_id: "00000000-0000-0000-0000-000000000011",
    username: "Zoya Ivanova",
    avatar_url: null,
    best_category: "Graph Algorithms",
    streak: 7,
    xpAll: 15400,
    xpWeek: 4200,
    xpToday: 980,
    accAll: 90.3,
    accWeek: 91.5,
    accToday: 92.0,
    quizzesAll: 54,
    quizzesWeek: 15,
    quizzesToday: 3,
  },
  {
    user_id: "00000000-0000-0000-0000-000000000012",
    username: "Mateo Silva",
    avatar_url: null,
    best_category: "Compiler Optimization",
    streak: 2,
    xpAll: 13800,
    xpWeek: 3100,
    xpToday: 640,
    accAll: 84.9,
    accWeek: 85.2,
    accToday: 88.0,
    quizzesAll: 49,
    quizzesWeek: 11,
    quizzesToday: 2,
  },
  {
    user_id: "00000000-0000-0000-0000-000000000013",
    username: "Hana Takahashi",
    avatar_url: null,
    best_category: "WebAssembly Runtimes",
    streak: 9,
    xpAll: 12250,
    xpWeek: 3950,
    xpToday: 860,
    accAll: 91.8,
    accWeek: 93.0,
    accToday: 91.5,
    quizzesAll: 44,
    quizzesWeek: 14,
    quizzesToday: 3,
  },
  {
    user_id: "00000000-0000-0000-0000-000000000014",
    username: "Gabriel Santos",
    avatar_url: null,
    best_category: "Kafka & Streaming",
    streak: 4,
    xpAll: 10600,
    xpWeek: 2750,
    xpToday: 510,
    accAll: 86.2,
    accWeek: 87.1,
    accToday: 83.0,
    quizzesAll: 38,
    quizzesWeek: 10,
    quizzesToday: 2,
  },
  {
    user_id: "00000000-0000-0000-0000-000000000015",
    username: "Nadia Al-Mansoor",
    avatar_url: null,
    best_category: "Cryptography & Math",
    streak: 10,
    xpAll: 9100,
    xpWeek: 3400,
    xpToday: 940,
    accAll: 94.2,
    accWeek: 95.6,
    accToday: 96.0,
    quizzesAll: 33,
    quizzesWeek: 12,
    quizzesToday: 3,
  },
  {
    user_id: "00000000-0000-0000-0000-000000000016",
    username: "Jonas Lindqvist",
    avatar_url: null,
    best_category: "Go Goroutines & Chans",
    streak: 1,
    xpAll: 7850,
    xpWeek: 1900,
    xpToday: 380,
    accAll: 82.5,
    accWeek: 84.0,
    accToday: 80.0,
    quizzesAll: 29,
    quizzesWeek: 7,
    quizzesToday: 1,
  },
  {
    user_id: "00000000-0000-0000-0000-000000000017",
    username: "Mei Lin Wang",
    avatar_url: null,
    best_category: "Computer Graphics 3D",
    streak: 6,
    xpAll: 6700,
    xpWeek: 2400,
    xpToday: 620,
    accAll: 89.1,
    accWeek: 90.2,
    accToday: 89.0,
    quizzesAll: 25,
    quizzesWeek: 9,
    quizzesToday: 2,
  },
  {
    user_id: "00000000-0000-0000-0000-000000000018",
    username: "Tobias Becker",
    avatar_url: null,
    best_category: "Operating Systems",
    streak: 3,
    xpAll: 5400,
    xpWeek: 1650,
    xpToday: 410,
    accAll: 83.8,
    accWeek: 85.0,
    accToday: 82.0,
    quizzesAll: 21,
    quizzesWeek: 6,
    quizzesToday: 1,
  },
  {
    user_id: "00000000-0000-0000-0000-000000000019",
    username: "Chioma Nwosu",
    avatar_url: null,
    best_category: "System Design",
    streak: 5,
    xpAll: 4300,
    xpWeek: 1850,
    xpToday: 550,
    accAll: 88.0,
    accWeek: 89.4,
    accToday: 87.5,
    quizzesAll: 17,
    quizzesWeek: 7,
    quizzesToday: 2,
  },
  {
    user_id: "00000000-0000-0000-0000-000000000020",
    username: "Dmitry Morozov",
    avatar_url: null,
    best_category: "Low Latency Networking",
    streak: 2,
    xpAll: 3200,
    xpWeek: 1200,
    xpToday: 290,
    accAll: 81.0,
    accWeek: 82.5,
    accToday: 79.0,
    quizzesAll: 13,
    quizzesWeek: 4,
    quizzesToday: 1,
  },
];

export function getMockLeaderboard(range: LeaderboardRange): LeaderboardEntry[] {
  const mapped = BASE_PLAYERS.map((p, idx) => {
    let xp = p.xpAll;
    let acc = p.accAll;
    let quizzes = p.quizzesAll;

    if (range === "week") {
      xp = p.xpWeek;
      acc = p.accWeek;
      quizzes = p.quizzesWeek;
    } else if (range === "today") {
      xp = p.xpToday;
      acc = p.accToday;
      quizzes = p.quizzesToday;
    }

    return {
      rank: 0,
      user_id: p.user_id,
      username: p.username,
      avatar_url: p.avatar_url,
      total_xp: xp,
      accuracy: acc,
      quizzes_taken: quizzes,
      best_category: p.best_category,
      streak: p.streak,
      previous_rank: idx + 1,
    };
  });

  mapped.sort((a, b) => {
    if (b.total_xp !== a.total_xp) {
      return b.total_xp - a.total_xp;
    }
    return b.accuracy - a.accuracy;
  });

  return mapped.map((entry, index) => ({
    ...entry,
    rank: index + 1,
  }));
}

export async function fetchLeaderboard(
  range: LeaderboardRange
): Promise<LeaderboardEntry[]> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const isConfigured =
    supabaseUrl &&
    !supabaseUrl.includes("placeholder") &&
    !supabaseUrl.includes("your-project");

  if (!isConfigured) {
    return getMockLeaderboard(range);
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase.rpc("leaderboard", {
      range,
    });

    if (error || !data || data.length === 0) {
      return getMockLeaderboard(range);
    }

    type RpcRow = {
      rank: number | string;
      user_id: string;
      username: string;
      avatar_url: string | null;
      total_xp: number | string;
      accuracy: number | string;
      quizzes_taken: number | string;
      previous_rank?: number | string | null;
    };

    return (data as RpcRow[]).map((row) => ({
      rank: Number(row.rank),
      user_id: row.user_id,
      username: row.username,
      avatar_url: row.avatar_url,
      total_xp: Number(row.total_xp),
      accuracy: Number(row.accuracy),
      quizzes_taken: Number(row.quizzes_taken),
      previous_rank: row.previous_rank ? Number(row.previous_rank) : undefined,
    }));
  } catch {
    return getMockLeaderboard(range);
  }
}

export function getCategoryDotColor(category?: string): string {
  if (!category) return "#df9d76";
  const c = category.toLowerCase();
  if (c.includes("dsa") || c.includes("tree") || c.includes("graph")) return "#df9d76";
  if (c.includes("system") || c.includes("linux") || c.includes("kernel")) return "#6c829d";
  if (c.includes("c++") || c.includes("c / c++") || c.includes("memory")) return "#c27ba0";
  if (c.includes("web") || c.includes("script") || c.includes("react")) return "#b084cc";
  if (c.includes("lang") || c.includes("rust") || c.includes("go") || c.includes("java")) return "#85b79d";
  return "#df9d76";
}

