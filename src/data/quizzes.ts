export interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface Quiz {
  id: string;
  title: string;
  category: "Languages" | "DSA" | "Web";
  questionCount: number;
  timeMinutes: number;
  accentColor: string;
  badge: string;
  description: string;
  questions: Question[];
}

export const QUIZZES: Quiz[] = [
  {
    id: "java-basics",
    title: "Java Basics",
    category: "Languages",
    questionCount: 20,
    timeMinutes: 15,
    accentColor: "from-violet-600/40 via-purple-600/20 to-transparent",
    badge: "Java",
    description: "JVM internals, memory model, and object-oriented paradigms.",
    questions: [
      {
        id: 1,
        question: "Which of the following is a valid way to start a JVM in Java?",
        options: [
          "java program.class",
          "javac program.java",
          "java program",
          "jvm start"
        ],
        correctAnswer: 2
      },
      {
        id: 2,
        question: "What is the size of an int data type in Java?",
        options: [
          "16 bits",
          "32 bits",
          "64 bits",
          "Depends on platform"
        ],
        correctAnswer: 1
      },
      {
        id: 3,
        question: "Which collection class is synchronized by default?",
        options: [
          "ArrayList",
          "LinkedList",
          "Vector",
          "HashSet"
        ],
        correctAnswer: 2
      },
      {
        id: 4,
        question: "What does the 'transient' keyword mean in Java?",
        options: [
          "Value cannot be serialized",
          "Variable is volatile across threads",
          "Variable cannot be modified",
          "Variable is stored in registers"
        ],
        correctAnswer: 0
      },
      {
        id: 5,
        question: "Which garbage collector was introduced as production-ready in Java 15?",
        options: [
          "Serial GC",
          "Parallel GC",
          "ZGC",
          "CMS GC"
        ],
        correctAnswer: 2
      }
    ]
  },
  {
    id: "cpp-fundamentals",
    title: "C++ Fundamentals",
    category: "Languages",
    questionCount: 20,
    timeMinutes: 15,
    accentColor: "from-blue-600/40 via-indigo-600/20 to-transparent",
    badge: "C++",
    description: "Pointers, references, RAII, and template metaprogramming.",
    questions: [
      {
        id: 1,
        question: "Which header file is required to use std::unique_ptr?",
        options: [
          "<utility>",
          "<memory>",
          "<algorithm>",
          "<pointer>"
        ],
        correctAnswer: 1
      },
      {
        id: 2,
        question: "What does RAII stand for in C++?",
        options: [
          "Resource Acquisition Is Initialization",
          "Rapid Application Interface Integration",
          "Runtime Allocation In Instruction",
          "Return Address In Iteration"
        ],
        correctAnswer: 0
      }
    ]
  },
  {
    id: "dsa-core",
    title: "DSA Core",
    category: "DSA",
    questionCount: 30,
    timeMinutes: 20,
    accentColor: "from-emerald-600/40 via-teal-600/20 to-transparent",
    badge: "DSA",
    description: "Trees, graphs, dynamic programming, and asymptotic bounds.",
    questions: [
      {
        id: 1,
        question: "What is the worst-case time complexity of QuickSelect?",
        options: [
          "O(N)",
          "O(N log N)",
          "O(N^2)",
          "O(log N)"
        ],
        correctAnswer: 2
      },
      {
        id: 2,
        question: "Which data structure is typically used to implement Dijkstra's algorithm efficiently?",
        options: [
          "Min Heap",
          "Queue",
          "Stack",
          "Hash Table"
        ],
        correctAnswer: 0
      }
    ]
  },
  {
    id: "web-dev-mastery",
    title: "Web Dev",
    category: "Web",
    questionCount: 25,
    timeMinutes: 18,
    accentColor: "from-fuchsia-600/40 via-pink-600/20 to-transparent",
    badge: "Web Dev",
    description: "HTTP/3, React server components, DOM lifecycle, and CSS Grid.",
    questions: [
      {
        id: 1,
        question: "What is the default rendering paradigm of Next.js App Router components?",
        options: [
          "Client Components",
          "Server Components",
          "Static HTML Only",
          "Edge Functions"
        ],
        correctAnswer: 1
      },
      {
        id: 2,
        question: "Which HTTP header is used to control client caching duration?",
        options: [
          "Cache-Control",
          "Keep-Alive",
          "ETag-Duration",
          "Origin-Policy"
        ],
        correctAnswer: 0
      }
    ]
  }
];
