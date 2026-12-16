export interface Question {
  id: number;
  rawId?: string;
  optionIds?: number[];
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export type QuizCategory = "Languages" | "DSA" | "Web" | "Systems" | "C / C++";

export interface Quiz {
  id: string;
  number: string;
  spineTitle: string;
  spineSubtitle: string;
  title: string;
  category: QuizCategory;
  difficulty: "Easy" | "Medium" | "Hard";
  xp: number;
  questionCount: number;
  timeMinutes: number;
  accentColor: string;
  description: string;
  bgHex: string;
  textHex: string;
  borderHex: string;
  questions: Question[];
}

export const categories = ["All", "DSA", "C / C++", "Languages", "Web", "Systems"] as const;

export const quizzes: Quiz[] = [
  {
    id: "skew-dsa",
    number: "01",
    spineTitle: "DSA",
    spineSubtitle: "Graphs & Trees",
    title: "Graph Theory & Tree Traversal",
    category: "DSA",
    difficulty: "Hard",
    xp: 550,
    questionCount: 4,
    timeMinutes: 15,
    accentColor: "from-orange-400 via-amber-300 to-transparent",
    description: "Tarjan strongly connected components, Dijkstra priority queues, and segment tree ranges.",
    bgHex: "#df9d76",
    textHex: "#2b1a11",
    borderHex: "#bf7c54",
    questions: [
      {
        id: 1,
        question: "What is the asymptotic time complexity of Dijkstra's algorithm with a Fibonacci heap on graph G(V, E)?",
        options: ["O(E + V log V)", "O(V^2)", "O(E log V)", "O(E * V)"],
        correctAnswer: 0,
        explanation: "With a Fibonacci heap, decrease-key takes amortized O(1), yielding total complexity of O(E + V log V)."
      },
      {
        id: 2,
        question: "Which traversal order guarantees topological ordering for a Directed Acyclic Graph (DAG)?",
        options: ["Breadth First Search queue ordering", "Reverse of DFS finishing times", "Pre-order DFS traversal", "In-order traversal"],
        correctAnswer: 1,
        explanation: "Reversing the post-visit (finishing) timestamps of depth-first search yields a valid topological sort."
      },
      {
        id: 3,
        question: "In Tarjan's bridge-finding algorithm, an edge (u, v) is a bridge if and only if:",
        options: ["low[v] > disc[u]", "low[v] == disc[u]", "low[v] < disc[u]", "disc[v] < disc[u]"],
        correctAnswer: 0,
        explanation: "If the lowest reachable discovery time from subtree v is strictly greater than u, no back edge bypasses (u, v)."
      },
      {
        id: 4,
        question: "What is the space complexity of a Segment Tree over an array of size N?",
        options: ["O(N log N)", "O(4N)", "O(N^2)", "O(log N)"],
        correctAnswer: 1,
        explanation: "Standard segment trees require at most 4N nodes for binary subtree bounds."
      }
    ]
  },
  {
    id: "dsa-dp-algo",
    number: "02",
    spineTitle: "DSA",
    spineSubtitle: "DP & Tries",
    title: "Algorithms & Dynamic Programming",
    category: "DSA",
    difficulty: "Hard",
    xp: 600,
    questionCount: 4,
    timeMinutes: 14,
    accentColor: "from-amber-500/30 via-orange-500/10 to-transparent",
    description: "Optimal substructure, overlapping subproblems, prefix tries, and shortest path algorithms.",
    bgHex: "#c87d46",
    textHex: "#2b1408",
    borderHex: "#a96432",
    questions: [
      {
        id: 1,
        question: "What is the time complexity to insert a string of length L into a Prefix Tree (Trie)?",
        options: ["O(L)", "O(L log N)", "O(N * L)", "O(1)"],
        correctAnswer: 0,
        explanation: "Trie insertion requires visiting each of the L characters exactly once, resulting in O(L) time complexity."
      },
      {
        id: 2,
        question: "In the 0/1 Knapsack problem with N items and capacity W, what is the asymptotic runtime of standard DP?",
        options: ["O(N * W)", "O(2^N)", "O(N log W)", "O(N + W)"],
        correctAnswer: 0,
        explanation: "The 2D dynamic programming table has N * W states, each solved in O(1) time, yielding O(N * W) pseudo-polynomial time."
      },
      {
        id: 3,
        question: "What is the primary condition required to apply Dynamic Programming to an optimization problem?",
        options: [
          "Optimal substructure and overlapping subproblems",
          "Graph must be acyclic and bipartite",
          "Greedy choice property at every step",
          "Input array must be sorted in advance"
        ],
        correctAnswer: 0,
        explanation: "Dynamic programming applies when the problem can be broken into overlapping subproblems that possess optimal substructure."
      },
      {
        id: 4,
        question: "What is the time complexity of the Floyd-Warshall all-pairs shortest paths algorithm on graph G(V, E)?",
        options: ["O(V^3)", "O(V * E log V)", "O(V^2)", "O(E * log V)"],
        correctAnswer: 0,
        explanation: "Floyd-Warshall tests every pair of vertices through every possible intermediate vertex using three nested loops, running in O(V^3)."
      }
    ]
  },
  {
    id: "c-programming",
    number: "03",
    spineTitle: "C Lang",
    spineSubtitle: "Pointers & Malloc",
    title: "C Systems Programming & Memory",
    category: "C / C++",
    difficulty: "Medium",
    xp: 500,
    questionCount: 4,
    timeMinutes: 10,
    accentColor: "from-blue-600/30 via-cyan-500/10 to-transparent",
    description: "Pointers, dynamic memory allocation, buffer safety, struct alignment, and bitwise operations.",
    bgHex: "#2b3d4f",
    textHex: "#ffffff",
    borderHex: "#3e5770",
    questions: [
      {
        id: 1,
        question: "What happens when you access memory after it has been freed via free(ptr)?",
        options: [
          "Undefined behavior (Use-After-Free vulnerability)",
          "The runtime automatically allocates new memory",
          "It always returns a null pointer exception",
          "It safely accesses the previous value guaranteed"
        ],
        correctAnswer: 0,
        explanation: "Accessing freed memory is undefined behavior in C and constitutes a major security flaw (Use-After-Free)."
      },
      {
        id: 2,
        question: "On a 64-bit architecture with standard 4-byte int alignment, what is sizeof(struct { char a; int b; char c; })?",
        options: ["6 bytes", "8 bytes", "12 bytes", "16 bytes"],
        correctAnswer: 2,
        explanation: "Due to structure padding to align int on 4-byte boundaries, char a has 3 padding bytes, followed by 4-byte int, followed by char c with 3 padding bytes, totaling 12 bytes."
      },
      {
        id: 3,
        question: "Which C standard library function formats string output while preventing buffer overflows through explicit buffer size bounding?",
        options: ["snprintf()", "sprintf()", "strcpy()", "gets()"],
        correctAnswer: 0,
        explanation: "snprintf takes an explicit maximum buffer length argument, preventing buffer overruns that plague sprintf and gets."
      },
      {
        id: 4,
        question: "What is the primary purpose of the volatile keyword in C?",
        options: [
          "Prevents the compiler from caching reads/writes to memory that may change outside program control",
          "Guarantees atomic multi-threaded operations without locks",
          "Stores variables exclusively in CPU registers",
          "Marks memory as read-only"
        ],
        correctAnswer: 0,
        explanation: "volatile tells the compiler that a variable's value may change at any time without any action by the code, preventing aggressive compiler optimizations."
      }
    ]
  },
  {
    id: "repel-cpp",
    number: "04",
    spineTitle: "C++20",
    spineSubtitle: "Concepts & RAII",
    title: "Modern C++20 Concepts & Coroutines",
    category: "C / C++",
    difficulty: "Hard",
    xp: 600,
    questionCount: 4,
    timeMinutes: 12,
    accentColor: "from-amber-100 via-stone-200 to-transparent",
    description: "Compile-time constraints, coroutines, ranges, and constexpr meta-programming.",
    bgHex: "#e5dcd1",
    textHex: "#26201b",
    borderHex: "#c8baa9",
    questions: [
      {
        id: 1,
        question: "What is the primary benefit of C++20 Concepts over traditional SFINAE?",
        options: [
          "Eliminates compiler overhead completely",
          "Provides human-readable compilation errors and concise constraint syntax",
          "Allows dynamic runtime polymorphism without vtables",
          "Guarantees parallel evaluation of templates"
        ],
        correctAnswer: 1,
        explanation: "Concepts replace cryptic SFINAE template boilerplate with clear semantic constraints and clean error diagnostics."
      },
      {
        id: 2,
        question: "Which keyword introduces a coroutine that yields a value to the caller in C++20?",
        options: ["co_return", "co_yield", "co_await", "coroutine_yield"],
        correctAnswer: 1,
        explanation: "co_yield suspends coroutine execution and produces a value back to the iterator/caller."
      },
      {
        id: 3,
        question: "What does std::views::filter evaluate to in the C++20 Ranges library?",
        options: ["A newly allocated vector", "A lazy view adaptor without owning data", "A synchronized pipeline thread", "An eager stream generator"],
        correctAnswer: 1,
        explanation: "Ranges views are non-owning, lazily evaluated abstractions with O(1) construction."
      },
      {
        id: 4,
        question: "What happens when an expression inside a consteval function cannot be evaluated at compile time?",
        options: ["It falls back to runtime execution", "A compilation error is emitted", "It issues a runtime warning", "Undefined behavior"],
        correctAnswer: 1,
        explanation: "consteval specifies immediate functions which must produce compile-time constants or fail compilation."
      }
    ]
  },
  {
    id: "drag-jvm",
    number: "05",
    spineTitle: "Java",
    spineSubtitle: "Streams & JVM",
    title: "Java Streams & JVM Internals",
    category: "Languages",
    difficulty: "Medium",
    xp: 450,
    questionCount: 4,
    timeMinutes: 10,
    accentColor: "from-amber-600/30 via-orange-500/10 to-transparent",
    description: "Deep dive into parallel stream pipelines, memory layout, ZGC load barriers, and bytecode execution.",
    bgHex: "#d97746",
    textHex: "#2b160b",
    borderHex: "#b85c2c",
    questions: [
      {
        id: 1,
        question: "Which intermediate operation in Java Stream API triggers an order-dependent stateful computation?",
        options: ["filter()", "map()", "sorted()", "peek()"],
        correctAnswer: 2,
        explanation: "sorted() is a stateful intermediate operation that must consume all elements before yielding any."
      },
      {
        id: 2,
        question: "What is the primary mechanism of the Z Garbage Collector (ZGC) to achieve sub-millisecond pauses?",
        options: ["Colored pointers & load barriers", "Stop-the-world compaction", "Mark-sweep reference counting", "Generational card tables only"],
        correctAnswer: 0,
        explanation: "ZGC uses reference coloring and load barriers to perform concurrent marking and relocation."
      },
      {
        id: 3,
        question: "What is the memory size of a standard object header in a 64-bit JVM with Compressed OOPs enabled?",
        options: ["8 bytes", "12 bytes", "16 bytes", "24 bytes"],
        correctAnswer: 1,
        explanation: "With Compressed OOPs enabled, the mark word is 8 bytes and the compressed klass pointer is 4 bytes, totaling 12 bytes."
      },
      {
        id: 4,
        question: "Which interface permits asynchronous computation composition in modern Java concurrency?",
        options: ["FutureTask", "CompletableFuture", "ForkJoinWorker", "RunnableScheduledFuture"],
        correctAnswer: 1,
        explanation: "CompletableFuture implements CompletionStage, enabling non-blocking chained pipelines."
      }
    ]
  },
  {
    id: "bend-rust",
    number: "06",
    spineTitle: "Rust",
    spineSubtitle: "Tokio & Pin",
    title: "Rust Async Runtime & Tokio Engine",
    category: "Languages",
    difficulty: "Hard",
    xp: 620,
    questionCount: 4,
    timeMinutes: 12,
    accentColor: "from-amber-400 via-yellow-200 to-transparent",
    description: "Pin mechanics, cooperative multitasking, work-stealing executors, and zero-cost futures.",
    bgHex: "#dcb974",
    textHex: "#2e210a",
    borderHex: "#be9b54",
    questions: [
      {
        id: 1,
        question: "Why does the Rust Future trait require Pin<&mut Self> instead of &mut Self?",
        options: [
          "To prevent self-referential generator structs from moving in memory",
          "To allow automatic garbage collection",
          "To force heap allocation via Box::pin",
          "To synchronize across thread boundaries"
        ],
        correctAnswer: 0,
        explanation: "Pin ensures that a self-referential future generated by async/await cannot move and invalidate internal pointers."
      },
      {
        id: 2,
        question: "What scheduling algorithm does the Tokio multi-threaded runtime utilize?",
        options: ["Cooperative work-stealing pool", "Round-robin round queue", "First-come first-served queue", "Priority preemptive scheduler"],
        correctAnswer: 0,
        explanation: "Tokio uses a work-stealing queue where idle worker threads steal tasks from other busy workers' local queues."
      },
      {
        id: 3,
        question: "What occurs if you invoke std::thread::sleep inside an asynchronous Tokio task?",
        options: [
          "It blocks the entire OS worker thread from polling other ready tasks",
          "It yields cooperatively to Tokio",
          "It raises a panic immediately",
          "Tokio automatically migrates other tasks"
        ],
        correctAnswer: 0,
        explanation: "Synchronous blocking calls like thread::sleep starve the worker thread and degrade async throughput."
      },
      {
        id: 4,
        question: "Which trait allows passing data safely between threads in Rust?",
        options: ["Send", "Sync", "Copy", "Clone"],
        correctAnswer: 0,
        explanation: "Types implementing Send indicate that ownership of the data can be transferred across thread boundaries safely."
      }
    ]
  },
  {
    id: "zoom-python",
    number: "07",
    spineTitle: "Python",
    spineSubtitle: "Bytecode & Malloc",
    title: "Python Bytecode & Memory Allocator",
    category: "Languages",
    difficulty: "Medium",
    xp: 420,
    questionCount: 4,
    timeMinutes: 10,
    accentColor: "from-stone-300 via-stone-100 to-transparent",
    description: "PyObject layout, reference counting cycles, PyMalloc arenas, and bytecode eval loops.",
    bgHex: "#d7d2ca",
    textHex: "#22201d",
    borderHex: "#b5afa6",
    questions: [
      {
        id: 1,
        question: "How does CPython detect circular references that cannot be freed by reference counting alone?",
        options: ["Cyclic garbage collection with tri-color doubly linked lists", "Mark-and-sweep stop-the-world pauses", "Weak reference pointers", "Static escape analysis"],
        correctAnswer: 0,
        explanation: "CPython's cyclic GC tracks container objects in generation lists and breaks reference cycles."
      },
      {
        id: 2,
        question: "What is PyMalloc optimized for in CPython?",
        options: ["Small memory allocations <= 512 bytes", "Massive numpy arrays", "Multi-gigabyte strings", "Thread stacks"],
        correctAnswer: 0,
        explanation: "PyMalloc manages 256KB arenas subdivided into pools and blocks tailored for allocations up to 512 bytes."
      },
      {
        id: 3,
        question: "What does the dis module in Python produce?",
        options: ["Human-readable bytecode instructions", "Native assembly code", "Abstract Syntax Trees", "Machine hex code"],
        correctAnswer: 0,
        explanation: "The dis module disassembles Python code objects into human-readable bytecode mnemonics."
      },
      {
        id: 4,
        question: "What is PEP 703 addressing in modern Python 3.13?",
        options: ["Making the Global Interpreter Lock (GIL) optional", "Removing type hints", "Deprecating async/await", "Restricting C extensions"],
        correctAnswer: 0,
        explanation: "PEP 703 provides free-threaded Python by making the GIL optional for true multi-core parallel execution."
      }
    ]
  },
  {
    id: "dive-systems",
    number: "08",
    spineTitle: "Raft",
    spineSubtitle: "Consensus Logs",
    title: "Distributed Systems & Raft Consensus",
    category: "Systems",
    difficulty: "Hard",
    xp: 650,
    questionCount: 4,
    timeMinutes: 15,
    accentColor: "from-stone-200 via-amber-100 to-transparent",
    description: "Consensus algorithms, vector clocks, split-brain mitigation, and log replication.",
    bgHex: "#eae3cb",
    textHex: "#2e2920",
    borderHex: "#c8be9f",
    questions: [
      {
        id: 1,
        question: "In the Raft consensus algorithm, how does a Candidate transition to Leader status?",
        options: [
          "By receiving votes from a strict majority of servers in the cluster",
          "By having the longest operating uptime",
          "By broadcasting an AppendEntries RPC with term 0",
          "By generating the highest cryptographic hash"
        ],
        correctAnswer: 0,
        explanation: "A candidate wins an election when it receives votes from a quorum (majority) of nodes for that term."
      },
      {
        id: 2,
        question: "What is the purpose of Vector Clocks in distributed data stores?",
        options: [
          "Synchronizing physical NTP clocks across nodes",
          "Capturing causal relationships and detecting concurrent write conflicts",
          "Determining network packet routing paths",
          "Hashing database partition keys"
        ],
        correctAnswer: 1,
        explanation: "Vector clocks record causality between events to distinguish chronological order from concurrent updates."
      },
      {
        id: 3,
        question: "According to the CAP theorem, what must a distributed system sacrifice under a network partition?",
        options: ["Either Consistency or Availability", "Scalability", "Durability", "Latency"],
        correctAnswer: 0,
        explanation: "When a partition occurs (P), a distributed system must choose between remaining available (A) or consistent (C)."
      },
      {
        id: 4,
        question: "What technique prevents stale reads in a leader-follower replicated database?",
        options: ["Read-after-write consistency with lease or quorum reads", "Eventual replication loops", "Random follower routing", "Periodic cache flushing"],
        correctAnswer: 0,
        explanation: "Leader leases or read quorums guarantee that the answering node possesses the latest committed state."
      }
    ]
  },
  {
    id: "spin-postgres",
    number: "09",
    spineTitle: "Postgres",
    spineSubtitle: "WAL & B-Tree",
    title: "PostgreSQL WAL & B-Tree Storage",
    category: "Systems",
    difficulty: "Hard",
    xp: 580,
    questionCount: 4,
    timeMinutes: 12,
    accentColor: "from-amber-200 via-amber-100 to-transparent",
    description: "Write-Ahead Logging, MVCC tuple visibility, VACUUM compaction, and index page splits.",
    bgHex: "#e3cda7",
    textHex: "#2c2112",
    borderHex: "#c5ad83",
    questions: [
      {
        id: 1,
        question: "Why must PostgreSQL write changes to the WAL buffer before modifying shared buffer table pages?",
        options: [
          "To enforce the Write-Ahead Logging protocol ensuring ACID durability on crash recovery",
          "To compress disk storage",
          "To avoid row locks during SELECTs",
          "To speed up network transport"
        ],
        correctAnswer: 0,
        explanation: "WAL guarantees durability by flushing log records to disk before writing dirty pages back to data files."
      },
      {
        id: 2,
        question: "How does PostgreSQL implement Multi-Version Concurrency Control (MVCC) at the tuple level?",
        options: ["xmin and xmax transaction IDs in each row header", "Central row lock tables", "Optimistic timestamps only", "Undo log rollbacks exclusively"],
        correctAnswer: 0,
        explanation: "Each tuple contains xmin and xmax headers to define visibility against current snapshot transaction IDs."
      },
      {
        id: 3,
        question: "What is the primary role of the VACUUM process in PostgreSQL?",
        options: ["Reclaiming space occupied by dead tuples and freezing transaction IDs", "Rebuilding indexes from scratch", "Truncating tables", "Encrypting WAL archives"],
        correctAnswer: 0,
        explanation: "VACUUM marks dead rows for reuse and freezes old transaction IDs to prevent 32-bit transaction wraparound."
      },
      {
        id: 4,
        question: "What is the default page size in a standard PostgreSQL database installation?",
        options: ["8 KB", "4 KB", "16 KB", "64 KB"],
        correctAnswer: 0,
        explanation: "PostgreSQL compiles with an 8 KB standard block/page size for heap and index tables."
      }
    ]
  },
  {
    id: "throw-kernel",
    number: "10",
    spineTitle: "Linux",
    spineSubtitle: "eBPF & Memory",
    title: "Linux Virtual Memory & eBPF",
    category: "Systems",
    difficulty: "Hard",
    xp: 640,
    questionCount: 4,
    timeMinutes: 14,
    accentColor: "from-stone-200 via-amber-50 to-transparent",
    description: "Page tables, translation lookaside buffer (TLB), ring buffers, and in-kernel eBPF verifier.",
    bgHex: "#eee7d6",
    textHex: "#29241b",
    borderHex: "#ccc2ad",
    questions: [
      {
        id: 1,
        question: "How does the Linux kernel avoid allocating physical memory immediately on malloc() or mmap()?",
        options: ["Demand paging triggered by minor page faults", "Synchronous zeroing", "Pre-allocating swap space", "Static paging"],
        correctAnswer: 0,
        explanation: "Memory is allocated in virtual address space; physical page frames are only allocated on first access via a page fault."
      },
      {
        id: 2,
        question: "What ensures that an eBPF program cannot crash the Linux kernel during execution?",
        options: ["The in-kernel static verifier checking safety, bounds, and termination", "Running in an emulated user process", "Preempting on CPU interrupts", "Compiling to pure interpreted python"],
        correctAnswer: 0,
        explanation: "The eBPF verifier performs static analysis to ensure memory safety, unprivileged access denial, and loop termination."
      },
      {
        id: 3,
        question: "What hardware component caches recent virtual-to-physical address translations in modern CPUs?",
        options: ["Translation Lookaside Buffer (TLB)", "Level 3 Cache", "Instruction Register", "Memory Controller Hub"],
        correctAnswer: 0,
        explanation: "The TLB caches recent virtual address page table translations to avoid expensive multi-level page walks."
      },
      {
        id: 4,
        question: "Which system call switches the CPU into ring 0 kernel space to request OS services?",
        options: ["syscall (or int 0x80)", "fork() only", "ioctl() only", "signal()"],
        correctAnswer: 0,
        explanation: "The syscall assembly instruction transitions the processor from ring 3 user privilege to ring 0 kernel execution."
      }
    ]
  },
  {
    id: "magnify-web",
    number: "11",
    spineTitle: "Next.js",
    spineSubtitle: "HTTP/3 & RSC",
    title: "Next.js App Router & HTTP/3 Arch",
    category: "Web",
    difficulty: "Medium",
    xp: 400,
    questionCount: 4,
    timeMinutes: 10,
    accentColor: "from-emerald-300 via-teal-200 to-transparent",
    description: "Server Actions, Partial Prerendering, QUIC transport layers, and zero-bundle hydration.",
    bgHex: "#cbd9c8",
    textHex: "#1c261b",
    borderHex: "#a6b9a2",
    questions: [
      {
        id: 1,
        question: "How does HTTP/3 overcome head-of-line blocking compared to HTTP/2?",
        options: [
          "By utilizing UDP through the QUIC transport protocol",
          "By increasing TCP window sizes dynamically",
          "By compressing headers with HPACK",
          "By mandating TLS 1.2 handshakes"
        ],
        correctAnswer: 0,
        explanation: "QUIC runs over UDP with independent multiplexed streams, so packet loss in one stream never blocks other streams."
      },
      {
        id: 2,
        question: "What is the primary difference between React Server Components (RSC) and standard SSR?",
        options: [
          "RSC executes on edge devices only",
          "RSC never ships component JavaScript to the browser bundle",
          "RSC re-executes on client-side state changes",
          "RSC cannot query databases directly"
        ],
        correctAnswer: 1,
        explanation: "RSC renders purely on the server and streams a lightweight virtual DOM payload without inflating client JS bundle size."
      },
      {
        id: 3,
        question: "Which cache tag function in Next.js App Router allows fine-grained on-demand ISR revalidation?",
        options: ["revalidatePath()", "revalidateTag()", "expireCache()", "invalidateStatic()"],
        correctAnswer: 1,
        explanation: "revalidateTag(tag) purges all cached fetch requests and pages marked with the specified cache tag."
      },
      {
        id: 4,
        question: "What cryptographic security measure is enforced by default on Next.js Server Actions?",
        options: ["Encrypted action IDs and CSRF origin verification", "Client-side AES encryption", "JWT header signing", "Biometric authorization"],
        correctAnswer: 0,
        explanation: "Next.js compiles unguessable action IDs and checks Host/Origin headers to prevent cross-site request forgery."
      }
    ]
  },
  {
    id: "draw-webgpu",
    number: "12",
    spineTitle: "WebGPU",
    spineSubtitle: "WGSL Shaders",
    title: "WebGPU Shaders & Matrix Pipelines",
    category: "Web",
    difficulty: "Medium",
    xp: 500,
    questionCount: 4,
    timeMinutes: 10,
    accentColor: "from-amber-400 via-rose-300 to-transparent",
    description: "WGSL shader stages, bind groups, render passes, and hardware compute pipelines.",
    bgHex: "#e5ab82",
    textHex: "#2d1b0f",
    borderHex: "#c5875b",
    questions: [
      {
        id: 1,
        question: "What shading language is mandated by the W3C WebGPU specification?",
        options: ["WGSL (WebGPU Shading Language)", "GLSL", "HLSL", "SPIR-V directly"],
        correctAnswer: 0,
        explanation: "WebGPU uses WGSL, which translates safely and portably to Metal (MSL), Direct3D (HLSL), and Vulkan (SPIR-V)."
      },
      {
        id: 2,
        question: "What is a major performance advantage of WebGPU over WebGL 2?",
        options: ["Support for general-purpose compute shaders and explicit pipeline state objects", "Lower frame rates", "Automatic CPU fallbacks", "Elimination of canvas tags"],
        correctAnswer: 0,
        explanation: "WebGPU brings compute shaders and precompiled pipelines, reducing CPU driver overhead and enabling parallel compute."
      },
      {
        id: 3,
        question: "In WebGPU, how are resources like uniform buffers and textures passed to shaders?",
        options: ["Through Bind Groups and Bind Group Layouts", "Via global state variables", "Through glUniformMatrix4fv", "Direct memory pointers"],
        correctAnswer: 0,
        explanation: "WebGPU groups related resources into Bind Groups mapped to shader binding indices."
      },
      {
        id: 4,
        question: "Which method submits recorded GPU command buffers for hardware execution in WebGPU?",
        options: ["queue.submit([commandBuffer])", "device.flush()", "gl.finish()", "canvas.renderNow()"],
        correctAnswer: 0,
        explanation: "The device queue processes command buffers queued via device.queue.submit()."
      }
    ]
  },
  {
    id: "strum-compilers",
    number: "13",
    spineTitle: "Compilers",
    spineSubtitle: "SSA & Types",
    title: "Compilers & Type Inference Systems",
    category: "Languages",
    difficulty: "Hard",
    xp: 610,
    questionCount: 4,
    timeMinutes: 12,
    accentColor: "from-amber-200 via-orange-100 to-transparent",
    description: "Hindley-Milner type inference, register allocation, SSA form, and LLVM IR transformations.",
    bgHex: "#ecdcae",
    textHex: "#2b210c",
    borderHex: "#ccba88",
    questions: [
      {
        id: 1,
        question: "What is the defining property of Static Single Assignment (SSA) form in intermediate representations?",
        options: ["Every variable is assigned exactly once, and every variable is defined before its use", "Functions can only have a single return statement", "Variables are allocated only to single CPU registers", "No branches are permitted"],
        correctAnswer: 0,
        explanation: "In SSA form, each variable is defined exactly once, dramatically simplifying compiler optimization algorithms."
      },
      {
        id: 2,
        question: "Which algorithm provides linear-time type inference in functional languages like ML and Haskell?",
        options: ["Hindley-Milner Algorithm W", "Dijkstra Shortest Path", "Knuth-Morris-Pratt", "PageRank Algorithm"],
        correctAnswer: 0,
        explanation: "Algorithm W implements Hindley-Milner type inference using unification without requiring explicit type annotations."
      },
      {
        id: 3,
        question: "What does a Phi (φ) function represent in SSA intermediate representations?",
        options: ["A function selecting a value based on the incoming control-flow path at a merge point", "A hardware floating point instruction", "A recursive function call", "A memory deallocation boundary"],
        correctAnswer: 0,
        explanation: "Phi functions merge values from different predecessor basic blocks at control flow convergence nodes."
      },
      {
        id: 4,
        question: "What is the primary benefit of LLVM's modular three-phase compiler design?",
        options: ["Any supported frontend language can target any backend hardware architecture via shared LLVM IR", "It compiles faster than all single-pass compilers", "It eliminates the need for syntax analysis", "It generates code without optimization"],
        correctAnswer: 0,
        explanation: "By decoupling the frontend (language-specific) and backend (architecture-specific) through LLVM IR, N languages and M targets require only N + M modules instead of N * M."
      }
    ]
  }
];

export function getQuizById(id: string): Quiz | undefined {
  return quizzes.find((q) => q.id === id);
}
