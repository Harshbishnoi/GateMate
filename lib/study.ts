import { z } from "zod";

const day = z.iso.date();
const title = z.string().trim().min(1).max(120);
export const kinds = ["Learn", "Practice", "PYQ", "Revision", "College"] as const;
export const mockTestSchema = z.object({
  id: z.string().uuid(),
  title: title,
  date: day,
  subject: title,
  score: z.number().min(0).max(100),
  totalMarks: z.number().int().min(1).max(100).default(100),
  rank: z.string().max(50).optional(),
  notes: z.string().max(500).optional(),
});
export type MockTest = z.infer<typeof mockTestSchema>;

export const userProfileSchema = z.object({
  exam: z.string().default("GATE CSE 2028"),
  targetYear: z.number().int().default(2028),
  targetInstitute: z.string().default("IIT Bombay / IISc Bangalore"),
  targetRank: z.string().default("Top 100"),
  timezone: z.string().default("Asia/Kolkata"),
  dailyTargetMinutes: z.number().int().default(150),
  weakSubjects: z.array(z.string()).default(["Engineering Mathematics", "Programming & Data Structures"]),
  collegeTimetable: z.string().default("Monday–Saturday: 9:00 AM – 6:00 PM"),
});
export type UserProfile = z.infer<typeof userProfileSchema>;

export const workspaceSchema = z.object({
  sessions: z.array(z.object({
    id: z.uuid(), date: day, kind: z.enum(kinds), subject: title, topic: title,
    minutes: z.number().int().min(1).max(1440),
    year: z.number().int().min(1984).max(2028).optional(),
    attempted: z.number().int().min(0).max(10000), correct: z.number().int().min(0).max(10000),
  }).refine(row => row.correct <= row.attempted, "Correct answers cannot exceed attempts.")).max(10000),
  tasks: z.array(z.object({
    id: z.uuid(), date: day, kind: z.enum(kinds), subject: title, topic: title,
    minutes: z.number().int().min(1).max(1440), done: z.boolean(),
    start: z.string().regex(/^([01][0-9]|2[0-3]):[0-5][0-9]$/).optional(),
    reviewOf: z.string().max(250).optional(),
  })).max(10000),
  completed: z.record(z.string().max(250), day),
  settings: z.object({
    weekday: z.number().int().min(15).max(720),
    sunday: z.number().int().min(15).max(720),
    target: day,
    name: title,
  }),
  mockTests: z.array(mockTestSchema).default([]),
  profile: userProfileSchema.optional(),
  onboarded: z.boolean().default(false),
});
export type Workspace = z.infer<typeof workspaceSchema>;
export type Task = Workspace["tasks"][number];
export type Session = Workspace["sessions"][number];
export type Kind = typeof kinds[number];

export const subjects = [
  { name: "Programming & Data Structures", short: "Data Structures", color: "#6959f5", topics: ["C programming","Recursion","Arrays and linked lists","Stacks and queues","Trees and BSTs","Heaps and graphs"] },
  { name: "Algorithms", short: "Algorithms", color: "#4275f5", topics: ["Asymptotic analysis","Searching and sorting","Hashing","Greedy algorithms","Dynamic programming","Divide and conquer","Graph traversal","Shortest paths and MST"] },
  { name: "Engineering Mathematics", short: "Mathematics", color: "#15a994", topics: ["Discrete mathematics","Combinatorics","Graph theory","Linear algebra","Calculus","Probability and statistics"] },
  { name: "Operating Systems", short: "Operating Systems", color: "#ef9a42", topics: ["System calls","Processes and threads","CPU scheduling","Synchronization","Deadlocks","Memory and virtual memory","File systems"] },
  { name: "Database Management Systems", short: "DBMS", color: "#d45fb5", topics: ["ER models","Relational algebra","SQL","Normalization","Indexing","Transactions and concurrency"] },
  { name: "Computer Networks", short: "Networks", color: "#1381c3", topics: ["Layered models and switching","Data link layer","IP addressing and routing","TCP and UDP","Application protocols"] },
  { name: "Theory of Computation", short: "TOC", color: "#7661c9", topics: ["Finite automata and regular languages","Context-free grammars and PDA","Pumping lemmas","Turing machines","Decidability"] },
  { name: "Compiler Design", short: "Compilers", color: "#299081", topics: ["Lexical analysis","Parsing","Syntax-directed translation","Runtime environments","Intermediate code and optimization"] },
  { name: "Digital Logic", short: "Digital Logic", color: "#ca6a37", topics: ["Boolean algebra and minimization","Combinational circuits","Sequential circuits","Number representation and arithmetic"] },
  { name: "Computer Organization & Architecture", short: "COA", color: "#5964c9", topics: ["Instructions and addressing","Datapath and control","Pipelining","Memory hierarchy","I/O and interrupts"] },
  { name: "General Aptitude", short: "Aptitude", color: "#588f37", topics: ["Verbal aptitude","Quantitative aptitude","Analytical reasoning","Spatial aptitude"] },
];

export type RoadmapMonthPlan = {
  month: string;
  summary: string;
  items: Array<{ subject: string; topics: string[] }>;
};

export type RoadmapPhase = {
  id: string;
  name: string;
  timing: string;
  description: string;
  focus: string[];
  months: RoadmapMonthPlan[];
};

export const phases: RoadmapPhase[] = [
  {
    id: "foundations",
    name: "Build the foundations",
    timing: "Nov 2026 – Feb 2027",
    description: "Master C, core data structures, digital logic circuits, and engineering mathematics.",
    focus: ["Programming & Data Structures", "Engineering Mathematics", "Digital Logic"],
    months: [
      {
        month: "Nov 2026",
        summary: "C basics, recursion & linear data structures",
        items: [
          { subject: "Programming & Data Structures", topics: ["C programming", "Recursion", "Arrays and linked lists"] },
        ],
      },
      {
        month: "Dec 2026",
        summary: "Trees, graphs & combinational digital circuits",
        items: [
          { subject: "Programming & Data Structures", topics: ["Stacks and queues", "Trees and BSTs", "Heaps and graphs"] },
          { subject: "Digital Logic", topics: ["Boolean algebra and minimization", "Combinational circuits"] },
        ],
      },
      {
        month: "Jan 2027",
        summary: "Sequential circuits & discrete mathematics",
        items: [
          { subject: "Digital Logic", topics: ["Sequential circuits", "Number representation and arithmetic"] },
          { subject: "Engineering Mathematics", topics: ["Discrete mathematics", "Combinatorics", "Graph theory"] },
        ],
      },
      {
        month: "Feb 2027",
        summary: "Linear algebra, calculus & probability",
        items: [
          { subject: "Engineering Mathematics", topics: ["Linear algebra", "Calculus", "Probability and statistics"] },
        ],
      },
    ],
  },
  {
    id: "core",
    name: "Cover the core",
    timing: "Mar – Aug 2027",
    description: "Complete high-weightage CS core systems, algorithms, databases, and networking.",
    focus: ["Algorithms", "Operating Systems", "Database Management Systems", "Computer Networks", "Computer Organization & Architecture"],
    months: [
      {
        month: "Mar 2027",
        summary: "Algorithm analysis, hashing & greedy strategies",
        items: [
          { subject: "Algorithms", topics: ["Asymptotic analysis", "Searching and sorting", "Hashing", "Greedy algorithms"] },
        ],
      },
      {
        month: "Apr 2027",
        summary: "Dynamic programming, divide & conquer & graph algorithms",
        items: [
          { subject: "Algorithms", topics: ["Dynamic programming", "Divide and conquer", "Graph traversal", "Shortest paths and MST"] },
        ],
      },
      {
        month: "May 2027",
        summary: "Processes, CPU scheduling & synchronization",
        items: [
          { subject: "Operating Systems", topics: ["System calls", "Processes and threads", "CPU scheduling", "Synchronization"] },
        ],
      },
      {
        month: "Jun 2027",
        summary: "Memory management, file systems & relational querying",
        items: [
          { subject: "Operating Systems", topics: ["Deadlocks", "Memory and virtual memory", "File systems"] },
          { subject: "Database Management Systems", topics: ["ER models", "Relational algebra", "SQL"] },
        ],
      },
      {
        month: "Jul 2027",
        summary: "Database internals & network routing layers",
        items: [
          { subject: "Database Management Systems", topics: ["Normalization", "Indexing", "Transactions and concurrency"] },
          { subject: "Computer Networks", topics: ["Layered models and switching", "Data link layer", "IP addressing and routing"] },
        ],
      },
      {
        month: "Aug 2027",
        summary: "Transport protocols & computer architecture",
        items: [
          { subject: "Computer Networks", topics: ["TCP and UDP", "Application protocols"] },
          { subject: "Computer Organization & Architecture", topics: ["Instructions and addressing", "Datapath and control", "Pipelining", "Memory hierarchy", "I/O and interrupts"] },
        ],
      },
    ],
  },
  {
    id: "finish",
    name: "Finish the syllabus",
    timing: "Sep – Oct 2027",
    description: "Wrap up formal languages, compiler phases, and daily General Aptitude speed.",
    focus: ["Theory of Computation", "Compiler Design", "General Aptitude"],
    months: [
      {
        month: "Sep 2027",
        summary: "Automata theory, decidability & compiler front-end",
        items: [
          { subject: "Theory of Computation", topics: ["Finite automata and regular languages", "Context-free grammars and PDA", "Pumping lemmas", "Turing machines", "Decidability"] },
          { subject: "Compiler Design", topics: ["Lexical analysis", "Parsing"] },
        ],
      },
      {
        month: "Oct 2027",
        summary: "Code optimization & complete General Aptitude",
        items: [
          { subject: "Compiler Design", topics: ["Syntax-directed translation", "Runtime environments", "Intermediate code and optimization"] },
          { subject: "General Aptitude", topics: ["Verbal aptitude", "Quantitative aptitude", "Analytical reasoning", "Spatial aptitude"] },
        ],
      },
    ],
  },
  {
    id: "revise",
    name: "Revise and test",
    timing: "Nov 2027 – exam",
    description: "Review weak topics, solve timed papers, and sharpen accuracy before GATE 2028.",
    focus: [],
    months: [
      { month: "Nov 2027", summary: "Full-syllabus revision pass & close any pending subtopics", items: [] },
      { month: "Dec 2027", summary: "Subject-wise timed PYQ sets & error-log remediation", items: [] },
      { month: "Jan 2028", summary: "Full-length mock tests, pacing & final formula review", items: [] },
    ],
  },
];

export type PhaseTopicStatus = {
  subject: string;
  topic: string;
  month: string;
  covered: boolean;
  completedDate?: string;
};

export type PhaseSubjectSummary = {
  subject: string;
  short: string;
  color: string;
  total: number;
  covered: number;
  pending: number;
  percentage: number;
  topics: PhaseTopicStatus[];
};

export type PhaseMonthSummary = {
  month: string;
  summary: string;
  total: number;
  covered: number;
  pending: number;
  percentage: number;
  topics: PhaseTopicStatus[];
};

export function getPhaseProgress(phase: RoadmapPhase, completed: Record<string, string>) {
  const monthByTopic = new Map<string, string>();
  for (const m of phase.months) {
    for (const item of m.items) {
      for (const topic of item.topics) {
        monthByTopic.set(topicKey(item.subject, topic), m.month);
      }
    }
  }

  const targetSubjects = phase.focus.length
    ? subjects.filter(s => phase.focus.includes(s.name))
    : subjects;

  const subjectSummaries: PhaseSubjectSummary[] = targetSubjects.map(subject => {
    const topicRows: PhaseTopicStatus[] = subject.topics.map(topic => {
      const key = topicKey(subject.name, topic);
      const completedDate = completed[key];
      return {
        subject: subject.name,
        topic,
        month: monthByTopic.get(key) ?? phase.timing,
        covered: Boolean(completedDate),
        completedDate,
      };
    });
    const covered = topicRows.filter(t => t.covered).length;
    const total = topicRows.length;
    return {
      subject: subject.name,
      short: subject.short,
      color: subject.color,
      total,
      covered,
      pending: total - covered,
      percentage: total ? Math.round((covered / total) * 100) : 0,
      topics: topicRows,
    };
  });

  const monthSummaries: PhaseMonthSummary[] = phase.months.map(m => {
    const topics: PhaseTopicStatus[] = m.items.flatMap(item =>
      item.topics.map(topic => {
        const key = topicKey(item.subject, topic);
        const completedDate = completed[key];
        return {
          subject: item.subject,
          topic,
          month: m.month,
          covered: Boolean(completedDate),
          completedDate,
        };
      })
    );
    const covered = topics.filter(t => t.covered).length;
    const total = topics.length;
    return {
      month: m.month,
      summary: m.summary,
      total,
      covered,
      pending: total - covered,
      percentage: total ? Math.round((covered / total) * 100) : 0,
      topics,
    };
  });

  const total = subjectSummaries.reduce((acc, s) => acc + s.total, 0);
  const covered = subjectSummaries.reduce((acc, s) => acc + s.covered, 0);
  const pending = total - covered;
  const percentage = total ? Math.round((covered / total) * 100) : 0;

  return {
    total,
    covered,
    pending,
    percentage,
    subjects: subjectSummaries,
    months: monthSummaries,
  };
}

export const topicCount = subjects.reduce((total, subject) => total + subject.topics.length, 0);
export const topicKey = (subject: string, topic: string) => subject + "/" + topic;
export const todayKey = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
export const dateAt = (date: string) => new Date(date + "T12:00:00Z");
export function shiftDay(date: string, days: number) {
  const value = dateAt(date);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}
export function displayDate(date: string, options: Intl.DateTimeFormatOptions) {
  return dateAt(date).toLocaleDateString("en-IN", { ...options, timeZone: "UTC" });
}

export function emptyWorkspace(name = "Student"): Workspace {
  return {
    sessions: [],
    tasks: [],
    completed: {},
    settings: { weekday: 150, sunday: 240, target: "2028-02-05", name },
    mockTests: [],
    profile: {
      exam: "GATE CSE 2028",
      targetYear: 2028,
      targetInstitute: "IIT Bombay / IISc Bangalore",
      targetRank: "Top 100",
      timezone: "Asia/Kolkata",
      dailyTargetMinutes: 150,
      weakSubjects: ["Engineering Mathematics", "Programming & Data Structures"],
      collegeTimetable: "Monday–Saturday: 9:00 AM – 6:00 PM",
    },
    onboarded: false,
  };
}

export function demoWorkspace(today: string): Workspace {
  const data = emptyWorkspace();
  const plan: Array<[string, number, Kind, number, boolean]> = [
    ["Arrays and linked lists", 45, "Learn", 0, true],
    ["Stack and queue PYQs", 30, "PYQ", 0, false],
    ["Recursion recap", 15, "Revision", 0, false],
    ["Tree traversals", 45, "Learn", 1, false],
  ];
  data.tasks = plan.map(([topic, minutes, kind, offset, done]) => ({
    id: crypto.randomUUID(), subject: subjects[0].name, topic, minutes, kind, date: shiftDay(today, offset), done,
  }));
  const minutes = [55, 125, 95, 165, 120, 195, 105, 145, 95, 135, 115, 180, 210, 45];
  data.sessions = minutes.map((duration, index) => ({
    id: crypto.randomUUID(), date: shiftDay(today, index - minutes.length + 1),
    kind: index % 2 ? "PYQ" : "Practice", subject: subjects[index % 3].name,
    topic: subjects[index % 3].topics[index % 3], minutes: duration,
    attempted: 14 + index, correct: 10 + Math.floor(index * .72),
  }));
  subjects.slice(0, 5).forEach((subject, index) => subject.topics.slice(0, [4, 3, 2, 2, 1][index]).forEach(topic => {
    data.completed[topicKey(subject.name, topic)] = shiftDay(today, -8 - index);
  }));
  return data;
}

export function streak(sessions: Session[], today: string) {
  const days = new Set(sessions.filter(session => session.kind !== "College").map(session => session.date));
  let day = days.has(today) ? today : shiftDay(today, -1);
  let count = 0;
  while (days.has(day)) {
    count++;
    day = shiftDay(day, -1);
  }
  return count;
}

export function toggleTopic(data: Workspace, subject: string, topic: string, today: string): Workspace {
  const key = topicKey(subject, topic);
  const completed = { ...data.completed };
  if (completed[key]) {
    delete completed[key];
    return { ...data, completed, tasks: data.tasks.filter(task => task.reviewOf !== key || task.done) };
  }
  completed[key] = today;
  return {
    ...data,
    completed,
    tasks: [...data.tasks, ...[1, 7, 21].flatMap(offset => {
      const date = shiftDay(today, offset);
      if (data.tasks.some(task => task.kind === "Revision" && task.subject === subject && task.topic === topic && task.date === date)) return [];
      return [{ id: crypto.randomUUID(), topic, subject, date, minutes: 20, kind: "Revision" as const, done: false, reviewOf: key }];
    })],
  };
}

export function summarize(sessions: Session[]) {
  const totals = sessions.reduce((total, session) => ({
    minutes: total.minutes + session.minutes,
    attempted: total.attempted + session.attempted,
    correct: total.correct + session.correct,
  }), { minutes: 0, attempted: 0, correct: 0 });
  return { ...totals, accuracy: totals.attempted ? Math.round(totals.correct / totals.attempted * 100) : null };
}
