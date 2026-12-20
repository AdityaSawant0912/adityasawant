// All portfolio content lives here so the render components stay presentational.

export const profile = {
  name: "Aditya Sawant",
  roles: [
    { label: "MS CS", org: "University at Buffalo", href: "https://www.buffalo.edu/" },
    { label: "Research Assistant", org: "CUBS", href: "https://www.buffalo.edu/cubs.html" },
    { label: "Ex — Software Development Intern", org: "Channel Core", href: "https://www.channelcore.io/" },
    { label: "Ex — SDE", org: "CarTrade Tech", href: "https://www.cartradetech.com/" },
  ],
  tagline: "Full-stack engineer. Production-minded, systems-first.",
  status: "Open to full-time SDE roles",
  location: "Buffalo, New York",
  headshot: "/headshot.jpg",
  resume: "https://resume.adityasawant.dev/pdf",
  email: "arsawant09@gmail.com",
};

export const intro =
  "Full-stack engineer. I build libraries, tools and products you can try. At work I've shipped a CRM that replaced five sales tools, an EHS job board serving 4,000+ users, and UI components for a site with 80M monthly users.";

export const work = [
  {
    date: "Aug 2026 — Present",
    title: "Software Development Intern",
    company: "Safety Knights",
    location: "Buffalo, New York",
    titleLink: "https://www.safetyknights.com/",
    tags: ["TypeScript", "React", "Node.js", "PostgreSQL", "Redis", "GitHub Actions", "Docker"],
    body: [
      "Back for a second term. Built an internal sales CRM that replaced 5 separate sales and marketing tools, so a 3-person team works from one login instead of five.",
      "Automated lead intake with REST APIs, webhooks and Node.js background jobs that pull in leads, email results and social stats, merge duplicate contacts and flag people already being contacted. Cut about 12 hours a week of manual data entry.",
      "Replaced manual monthly reports with automated ones showing each partner what their package delivered.",
      "Added role-based logins, plus Slack and email alerts from a Redis job queue, so each person sees only their own work and hears about new tasks the moment they're assigned.",
      "Set up CI/CD with GitHub Actions and Docker: 1,500+ automated tests on every change, updates shipped in about 5 minutes. Delivered as a solo developer working with AI coding agents.",
    ],
  },
  {
    date: "Feb 2026 — Present",
    title: "Research Assistant (Part-Time)",
    company: "CUBS Lab — SUNY Research Foundation",
    location: "Buffalo, New York",
    titleLink: "https://www.buffalo.edu/cubs.html",
    tags: ["Python", "Flask", "Playwright", "LLM/RAG", "OpenSearch", "pgvector", "React", "OpenShift", "SAML SSO"],
    body: [
      "Designed a 3-stage async streaming pipeline (scrape → LLM extract → persist) with backpressure-bounded queues across Playwright/BeautifulSoup scrapers for NIH, PCORI, and AAMC grant sources — retry-only persistence keeps the happy path off disk.",
      "Built a dual-strategy LLM extraction system (field-level summarization vs. full-document structured extraction) against an OpenAI-compatible gateway, replacing brittle per-field scraping.",
      "Replaced a grants.gov search dependency with in-house OpenSearch (Lucene query syntax, blue/green zero-downtime reindexing) and added pgvector-based RAG search plus a grant Q&A chat assistant.",
      "Shipped a data-dense React/MUI/Redux frontend and deployed the system (Flask + React SPA, MySQL/OpenSearch/pgvector) on OpenShift with a weekly Kubernetes CronJob crawl.",
      "Closed a security gap by moving the Flask API behind university single sign-on (SAML), so only authenticated users can reach grant data.",
    ],
  },
  {
    date: "May 2026 — Jun 2026",
    title: "Software Development Intern",
    company: "Channel Core",
    location: "Irvine, California",
    titleLink: "https://www.channelcore.io/",
    tags: ["OAuth", "Node.js", "PostgreSQL", "Neon", "AWS S3", "CI/CD"],
    body: [
      "Integrated 6 social platforms (Instagram, YouTube, TikTok, LinkedIn, Snapchat, X) via OAuth with automatic token refresh and credential rotation, syncing 500+ creator records daily with 0 data loss.",
      "Architected separate dev/prod environments on Neon with automated S3 backups and branch protection — serving 150+ creators with zero risk of dev changes affecting live users.",
      "Built a video-level analytics pipeline using YouTube Data API v3 + Analytics API v2, modelled with a Drizzle ORM schema. Debugged a Neon HTTP driver vs. standard Postgres discrepancy in .returning() behavior that silently dropped insert results.",
      "Worked around LinkedIn OAuth's r_dma_portability_3rd_party scope being EEA-only — restructured the token exchange flow so non-EEA users don't hit a silent auth failure.",
    ],
  },
  {
    date: "Jan 2026 — May 2026",
    title: "Software Development Intern",
    company: "Safety Knights",
    location: "Buffalo, New York",
    titleLink: "https://www.safetyknights.com/",
    tags: ["Express", "Node.js", "Angular", "MongoDB", "GridFS", "node-cron", "CI/CD"],
    body: [
      "Shipped an EHS job board now serving 4,000+ users: Express/Node.js API (75+ endpoints, AES-256 encryption), Angular v17 SSR frontend, and a standalone admin console — three independently deployable codebases.",
      "Modelled the data layer with 4 Mongoose schemas — compound, geospatial, and full-text indexes. Multi-axis job search and hourly listing expiration via node-cron.",
      "Built full candidate pipeline — GridFS document storage, 5-stage status tracking, 3 automated email flows — with admin filtering by location, experience, and certification.",
    ],
  },
  {
    date: "Aug 2024 — Jun 2025",
    title: "Software Development Engineer",
    company: "Carwale [CarTrade Tech]",
    location: "Mumbai, India",
    titleLink: "https://www.carwale.com/",
    tags: ["React", "React Native", "TypeScript", "Redux", ".NET", "MySQL", "CI/CD"],
    body: [
      "Maintained the Oxygen Design System, a shared library of 70+ React and React Native components used across a site with 80M monthly users, cutting bundle size 10% on key pages.",
      "Led dark mode for 60+ React Native components using React Context, so themes switch instantly with no reload.",
      "Built React/Redux frontends across multiple product verticals; cut page load times via DOM restructuring, lazy loading, and image-rendering improvements.",
      "Used AI coding tools to cut a two-week migration across 250+ files to 2 days.",
      "Built developer tooling (unused-CSS detection, import management, build optimization) and a modular Template Engine for ad generation; led responsive micro-site and dynamic UI development.",
    ],
  },
  {
    date: "2024",
    title: "Full Stack Web Developer Intern",
    company: "Kutchi Printers & Allied Industries Association",
    location: "Mumbai, India",
    tags: ["NextJS", "MySQL", "CI/CD", "VPS"],
    body: [
      "Built an inquiry routing portal for a printers' association — clients submit inquiries by printing category, automatically distributed to matching members via email. Included member advertisement placements and a scalable admin interface.",
    ],
  },
  // {
  //   date: "2023",
  //   title: "Full Stack Web Developer Intern",
  //   location: "Event Management Startup — Mumbai & Remote",
  //   tags: [],
  //   body: [
  //     "Co-built a real-time collaborative agenda builder for remote event teams — drag-and-drop section management, task assignment, scheduling, and document sharing in a shared hub.",
  //   ],
  // },
  {
    date: "2022 — 2023",
    title: "Full Stack Web Developer Intern",
    company: "Indian Development Foundation",
    location: "Mumbai, India",
    tags: ["NodeJS", "ReactJS", "MySQL", "VPS"],
    body: [
      "Developed a role-based web portal (teachers, students, administrators) for Balgurukul school management. Replaced manual Google Forms grading with a custom UI that eliminated redundant data entry and significantly reduced teacher workload.",
    ],
  },
];

// Featured projects. `demo` picks the interactive panel in components/Demos.js.
export const projects = [
  {
    id: "syllabus",
    title: "Syllabus Compliance Agent",
    line: "CSE 510 team project, where I led the agent and workflow design. It reads a UB syllabus, flags missing or conflicting required policies with quotes, and hands a person the final call. On unseen syllabi it caught 11 of 12 planted problems and never passed a non-compliant one.",
    stack: "Python, Postgres, Docker, OpenShift",
    links: [],
    demo: "syllabus",
    size: "full",
  },
  {
    id: "optimus",
    title: "Optimus",
    line: "Zero-dependency feature flags for TypeScript, with React, Angular and Node/SSR adapters. Published on npm as @useoptimus.",
    stack: "TypeScript, React, Angular, Node.js",
    links: [
      { label: "Docs", href: "https://optimus.adityasawant.dev" },
      { label: "Code", href: "https://github.com/AdityaSawant0912/optimus" },
    ],
    demo: "optimus",
    size: "wide",
  },
  {
    id: "bro",
    title: "bro-cli",
    line: "A Rust alias manager. It emits shell code for your shell to evaluate, so cd and venv activation stick.",
    stack: "Rust, TOML, clap",
    links: [
      { label: "Site", href: "https://bro.adityasawant.dev" },
      { label: "Code", href: "https://github.com/AdityaSawant0912/bro-cli" },
    ],
    demo: "bro",
    size: "narrow",
  },
  {
    id: "herald",
    title: "Herald",
    line: "Notification delivery for Node: Slack, email and in-app, with retries and idempotency, recorded in your own database. Pre-release on npm.",
    stack: "TypeScript, Node.js, Postgres",
    links: [
      { label: "Docs", href: "https://herald.adityasawant.dev" },
      { label: "Code", href: "https://github.com/AdityaSawant0912/herald" },
    ],
    demo: "herald",
    size: "half",
  },
  {
    id: "vantage",
    title: "Vantage",
    line: "Self-hosted web analytics. A client tracker and an infra-free core, with Redis, BullMQ and Postgres adapters.",
    stack: "TypeScript, Redis, Postgres",
    links: [
      { label: "Docs", href: "https://vantage.adityasawant.dev" },
      { label: "Code", href: "https://github.com/AdityaSawant0912/vantage" },
    ],
    demo: "vantage",
    size: "half",
  },
  {
    id: "kibitz",
    title: "Kibitz",
    line: "Free chess game review that runs in your browser. Stockfish in WebAssembly labels every move of your chess.com games, and a Chrome extension opens the review the moment a game ends. No account, no server.",
    stack: "Next.js, TypeScript, Stockfish WASM, IndexedDB, Chrome extension",
    links: [
      { label: "Open app", href: "https://kibitz.adityasawant.dev" },
      { label: "Code", href: "https://github.com/AdityaSawant0912/kibitz" },
    ],
    demo: "kibitz",
    size: "wide",
  },
  {
    id: "larder",
    title: "Larder",
    line: "A shared pantry and grocery app for web, iOS and Android.",
    stack: "Next.js, MongoDB, Capacitor",
    links: [{ label: "Open app", href: "https://larder.adityasawant.dev" }],
    demo: "larder",
    size: "narrow",
  },
];

export const earlier = [
  {
    title: "S3A-Net",
    note: "Self-attention network for few-shot hyperspectral image classification, co-researched under Dr. Manimala Mahato and Prof. Biplab Banerjee.",
    year: "2023 — 2024",
  },
  { title: "Plan It", note: "Task manager that takes natural-language input.", year: "2022 — 2023" },
  { title: "Project Gallery", note: "Where SAKEC students showcase their projects.", year: "2021 — 2022" },
  {
    title: "P5.js experiments",
    note: "Ray tracing, fractal trees, Game of Life, A* and game remakes.",
    year: "2020 — 2023",
    href: "https://p5.adityasawant.dev",
  },
];

export const education = [
  {
    date: "Aug 2025 — Dec 2026 (exp.)",
    title: "University at Buffalo — MS Computer Science",
    location: "Buffalo, New York · GPA 3.83",
    titleLink: "https://www.buffalo.edu/",
    tags: [],
    body: [
      "Relevant coursework: Database Systems, Operating Systems, Analysis of Algorithms, Software Security.",
    ],
  },
  {
    date: "Aug 2020 — Jun 2024",
    title: "Shah & Anchor Kutchhi Engineering College — B.E., University of Mumbai",
    location: "Chembur, Mumbai",
    titleLink: "https://www.sakec.ac/",
    tags: [],
    body: [],
  },
];

export const talks = [
  {
    date: "05 Aug 2023",
    title: "Mastering the Web",
    titleLink: "https://www.sakec.ac.in/csi-sakec/mastering-the-web/",
    location: "SAKEC, Mumbai",
    tags: [],
    body: [
      "Taught HTML, CSS, JavaScript, Node.js, and database connectivity to 100+ junior students. Attendees shipped mini-projects on full web stacks by the end of the session.",
    ],
  },
  {
    date: "20 Jan 2023",
    title: "Level Up Creative Coding with P5.js",
    titleLink: "https://www.sakec.ac.in/csi-sakec/level-up-creative-coding-with-p5-js/",
    location: "SAKEC, Mumbai",
    tags: [],
    body: [
      "Ran a hands-on creative-coding workshop on JavaScript fundamentals and P5.js. Participants built generative designs, wall art, and interactive sketches.",
    ],
  },
];

export const contacts = [
  { label: "Email", href: "mailto:arsawant09@gmail.com", value: "arsawant09@gmail.com" },
  { label: "GitHub", href: "https://github.com/AdityaSawant0912", value: "AdityaSawant0912" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/adityasawant09/", value: "adityasawant09" },
  { label: "X (Twitter)", href: "https://www.x.com/adzzhere/", value: "adzzhere" },
  { label: "Résumé", href: "https://resume.adityasawant.dev/pdf", value: "resume.adityasawant.dev/pdf" },
];
