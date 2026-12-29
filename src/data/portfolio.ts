export interface LinkItem {
  label: string;
  href: string;
  external?: boolean;
}

export interface NewsItem {
  date: string;
  text: string;
  link?: { label: string; href: string; external?: boolean };
}

export interface Publication {
  title: string;
  href: string;
  external?: boolean;
  authors: { name: string; self?: boolean }[];
  venue: string;
  venueDetail?: string;
  highlight?: boolean;
  links: LinkItem[];
  bibtex?: string;
}

export interface WorkItem {
  name: string;
  org: string;
  period: string;
  href: string;
  summary: string;
  impact: string;
  image?: "regulaido" | "plazmapunk" | "fiindo" | "tessera" | "withrssle";
  video?: string;
  links: LinkItem[];
}

export interface ProjectItem {
  year: string;
  name: string;
  href: string;
  description: string;
}

export interface TalkItem {
  title: string;
  event: string;
  date: string;
  href: string;
  image: "codetalks" | "llmday";
  alt: string;
}

export interface ExperienceItem {
  period: string;
  role: string;
  org: string;
  orgHref?: string;
  detail: string;
}

export const PROFILE = {
  name: "Mohamed Rissal Hedna",
  shortName: "Rissal Hedna",
  role: "AI Researcher & Engineer",
  location: "Hamburg, Germany",
  email: "rissalhedna@gmail.com",
  siteUrl: "https://rissalhedna.github.io",
  description:
    "Mohamed Rissal Hedna — AI researcher and engineer in Hamburg building reliable language models, multimodal pipelines, and applied agentic systems.",
  social: [
    {
      label: "Google Scholar",
      href: "https://scholar.google.com/citations?user=SiuhbDEAAAAJ&hl=en",
      external: true,
    },
    {
      label: "GitHub",
      href: "https://github.com/rissalhedna",
      external: true,
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/rissal-h-949486121/",
      external: true,
    },
    {
      label: "Email",
      href: "mailto:rissalhedna@gmail.com",
      external: false,
    },
  ] satisfies LinkItem[],
};

export const RECENT_NEWS: NewsItem[] = [
  {
    date: "Dec 2026",
    text: "Published agentify-codebase and wrote up the numbers from 801 coding-agent sessions on splitting big files and replacing AGENTS.md prose with local checks.",
    link: { label: "Engineering writeup", href: "/agentify/" },
  },
  {
    date: "Nov 2026",
    text: "Spoke at code.talks Hamburg on teaching language models to know when they don’t know.",
    link: {
      label: "Speaker page",
      href: "https://www.codetalks.com/speaker/mohamed-rissal-hedna",
      external: true,
    },
  },
  {
    date: "Oct 2026",
    text: "Presented SECL at EMNLP 2026 (Main Conference) in Budapest.",
    link: { label: "Interactive walkthrough", href: "/secl/" },
  },
  {
    date: "Aug 2026",
    text: "Joined PHAROS Labs full-time as a Forward Deployed AI Engineer building Regulaido.",
    link: {
      label: "PHAROS Labs",
      href: "https://pharos-labs.com/",
      external: true,
    },
  },
  {
    date: "Aug 2026",
    text: "Released Darija LLM From Scratch, a two-notebook course for Arabic-speaking ML engineers.",
    link: {
      label: "GitHub",
      href: "https://github.com/rissalhedna/darija-llm-from-scratch",
      external: true,
    },
  },
];

export const PUBLICATIONS: Publication[] = [
  {
    title:
      "Self-Calibrating Language Models via Test-Time Discriminative Distillation",
    href: "/secl/",
    authors: [
      { name: "Mohamed Rissal Hedna", self: true },
      { name: "Jan Strich" },
      { name: "Martin Semmann" },
      { name: "Chris Biemann" },
    ],
    venue: "EMNLP 2026",
    venueDetail: "Main Conference, Budapest",
    highlight: true,
    links: [
      {
        label: "arXiv",
        href: "https://arxiv.org/abs/2604.09624",
        external: true,
      },
      {
        label: "Code",
        href: "https://github.com/rissalhedna/SECL",
        external: true,
      },
      { label: "Interactive walkthrough", href: "/secl/" },
    ],
    bibtex: `@inproceedings{hedna2026secl,
  title     = {Self-Calibrating Language Models via Test-Time Discriminative Distillation},
  author    = {Hedna, Mohamed Rissal and Strich, Jan and Semmann, Martin and Biemann, Chris},
  booktitle = {Proceedings of the 2026 Conference on Empirical Methods in Natural Language Processing},
  year      = {2026}
}`,
  },
  {
    title:
      "Adversarial Patch Attacks on Vision-Based Cargo Occupancy Estimation via Differentiable 3D Simulation",
    href: "https://arxiv.org/abs/2511.19254",
    external: true,
    authors: [
      { name: "Mohamed Rissal Hedna", self: true },
      { name: "Sesugh Samuel Nder" },
    ],
    venue: "arXiv:2511.19254",
    venueDetail: "Preprint, 2025",
    links: [
      {
        label: "arXiv",
        href: "https://arxiv.org/abs/2511.19254",
        external: true,
      },
    ],
  },
  {
    title: "A Model for the Automatic Mixing of Multiple Audio and Video Clips",
    href: "https://ieeexplore.ieee.org/abstract/document/10337600",
    external: true,
    authors: [
      { name: "Mohamed Rissal Hedna", self: true },
      { name: "Y. Djemmal" },
      { name: "K. Mershad Mershad" },
    ],
    venue: "IEEE Cyberworlds (CW)",
    venueDetail: "2023",
    links: [
      {
        label: "Paper",
        href: "https://ieeexplore.ieee.org/abstract/document/10337600",
        external: true,
      },
      {
        label: "Code",
        href: "https://github.com/rissalhedna/Automatic-Mixing-of-Audio-and-Video",
        external: true,
      },
    ],
  },
];

export const SELECTED_WORK: WorkItem[] = [
  {
    name: "Regulaido",
    org: "PHAROS Labs",
    period: "2024 – now",
    href: "https://pharos-labs.com/regulaido",
    summary:
      "Agentic medical writing and literature review platform for regulated life sciences.",
    impact:
      "Built hallucination-detection layers cutting unsupported claims by ~78% and reduced RAG latency by ~55%.",
    image: "regulaido",
    video: "/videos/regulaido.mp4",
    links: [
      {
        label: "Regulaido",
        href: "https://pharos-labs.com/regulaido",
        external: true,
      },
      {
        label: "PHAROS Labs",
        href: "https://pharos-labs.com/",
        external: true,
      },
    ],
  },
  {
    name: "Plazmapunk",
    org: "AdaLab",
    period: "2023 – 2024",
    href: "https://plazmapunk.com/",
    summary:
      "Audio-reactive multimodal AI video generation platform serving 220K+ creators.",
    impact:
      "Engineered inference and serving optimizations that raised peak-load throughput by ~60%.",
    image: "plazmapunk",
    video: "/videos/plazmapunk-preview.mp4",
    links: [
      { label: "Plazmapunk", href: "https://plazmapunk.com/", external: true },
      { label: "AdaLab", href: "https://www.adalab.ai/", external: true },
    ],
  },
  {
    name: "Tessera",
    org: "Creator",
    period: "2026",
    href: "https://tessera.withrssle.com/",
    summary:
      "Eligibility-first European master’s discovery and application workspace built with FastAPI, PostgreSQL, React 19, and MapLibre.",
    impact:
      "Pairs deterministic admissions rule evaluation with multilingual (EN/FR/AR) document workspaces and an interactive European program map.",
    image: "tessera",
    links: [
      {
        label: "tessera.withrssle.com",
        href: "https://tessera.withrssle.com/",
        external: true,
      },
    ],
  },
  {
    name: "Fiindo",
    org: "Contract",
    period: "2025",
    href: "https://www.fiindo.com/",
    summary: "AI investment copilot covering 12,000+ stocks and ETFs.",
    impact:
      "Built an agentic media pipeline turning raw financial fundamentals into narrated short-form video, with ~3× faster repeat renders.",
    image: "fiindo",
    video: "/videos/fiindo.mp4",
    links: [
      { label: "fiindo.com", href: "https://www.fiindo.com/", external: true },
    ],
  },
  {
    name: "withrssle",
    org: "Founder",
    period: "Ongoing",
    href: "https://withrssle.com",
    summary:
      "Independent education platform helping North African students navigate European university applications and scholarships.",
    impact:
      "Grown organically to a 130K+ audience with multilingual guides, application tools, and community mentorship.",
    image: "withrssle",
    links: [
      {
        label: "withrssle.com",
        href: "https://withrssle.com",
        external: true,
      },
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    year: "2026",
    name: "Agent Skills (agentify-codebase, scale-coding-agents & desloppify)",
    href: "https://github.com/rissalhedna/skills",
    description:
      "Coding-agent skills for <100ms local AST checks, file-size caps, Inverse Trust Pyramid guardrails & verification, and cleaning up AI-generated prose and code, with numbers from 801 sessions in the /agentify/ notes.",
  },
  {
    year: "2026",
    name: "Darija LLM From Scratch",
    href: "https://github.com/rissalhedna/darija-llm-from-scratch",
    description:
      "Two-notebook educational series for Arabic-speaking developers: an Arabic-aware BPE tokenizer, a 10.6M-parameter GPT trained on Darija Wikipedia, and a bits-per-character tokenizer ablation.",
  },
  {
    year: "2024",
    name: "T5-Efficient",
    href: "https://github.com/rissalhedna/Git-Commit-Message-Generation",
    description:
      "T5 trained from scratch for commit-message generation, then compressed 81% (17.7M → 3.3M parameters) via structured pruning and architecture search.",
  },
  {
    year: "2024",
    name: "UniLLM",
    href: "https://github.com/rissalhedna/unillm-backend",
    description:
      "Dense-retrieval RAG assistant for international students relocating to Germany, with async streaming responses and an automated web crawler.",
  },
];

export const TALKS: TalkItem[] = [
  {
    title: "Confidently Wrong: Teaching an LLM to Know When It Doesn’t Know",
    event: "code.talks 2026 · Hamburg",
    date: "Nov 4, 2026",
    href: "https://www.codetalks.com/speaker/mohamed-rissal-hedna",
    image: "codetalks",
    alt: "code.talks 2026 speaker card for Mohamed Rissal Hedna",
  },
  {
    title: "Self-Calibrating Language Models",
    event: "LLMDay Hamburg",
    date: "2026",
    href: "https://certified.fyi/c/54Z6hBsG-Fl6Zybnn-25NnXyZL-r9yqEUb9",
    image: "llmday",
    alt: "Mohamed Rissal Hedna presenting at LLMDay Hamburg",
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    period: "2024 – now",
    role: "AI Engineer",
    org: "PHAROS Labs",
    orgHref: "https://pharos-labs.com/",
    detail:
      "Forward Deployed since Aug 2026 (part-time prior). Hallucination detection, evaluation harnesses, and production RAG for Regulaido.",
  },
  {
    period: "2025 – 2026",
    role: "Graduate Researcher",
    org: "Language Technology Group, University of Hamburg",
    orgHref: "https://www.inf.uni-hamburg.de/en/inst/ab/lt/home.html",
    detail:
      "LLM uncertainty quantification and test-time calibration (SECL) with Prof. Chris Biemann and Jan Strich.",
  },
  {
    period: "2024 – 2026",
    role: "M.Sc. Intelligent Adaptive Systems",
    org: "University of Hamburg",
    orgHref: "https://www.inf.uni-hamburg.de/en/studies/master/ias.html",
    detail: "Grade 1.49. Thesis: SECL: Self-Calibrating Language Models.",
  },
  {
    period: "2025",
    role: "AI Engineer (Contract)",
    org: "Fiindo",
    orgHref: "https://www.fiindo.com/",
    detail: "Automated financial data-to-video generation pipeline.",
  },
  {
    period: "2023 – 2024",
    role: "ML Developer",
    org: "AdaLab UG",
    orgHref: "https://www.adalab.ai/",
    detail: "Multimodal generative video infrastructure powering Plazmapunk.",
  },
  {
    period: "2022",
    role: "Visiting Research Assistant",
    org: "Advanced Telerobotics Lab, Kent State University",
    detail:
      "Sub-50ms CNN obstacle detection on embedded NVIDIA Jetson with LiDAR-vision fusion.",
  },
  {
    period: "2019 – 2023",
    role: "B.Sc. Computer Science",
    org: "Lebanese American University",
    detail: "CGPA 3.91/4.0, High Distinction, MEPI Tomorrow’s Leaders scholar.",
  },
];
