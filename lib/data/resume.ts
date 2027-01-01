export interface ExperienceProject {
  name: string;
  description: string;
  responsibilities?: string;
  tech: string[];
}

export interface ExperienceEntry {
  title: string;
  company: string;
  /** Agency or contractor the role is through. */
  via?: string;
  location: string;
  startDate: string;
  endDate: string;
  projects: ExperienceProject[];
}

export interface CaseStudy {
  problem: string;
  built: string;
  decisions: { name: string; text: string }[];
  closingLabel: string;
  closing: string;
}

export interface PersonalProject {
  title: string;
  year: number;
  description: string;
  tech: string[];
  /** Shown in place of the description. */
  caseStudy?: CaseStudy;
}

export interface SkillCategory {
  label: string;
  skills: string[];
}

export const profile = {
  name: "Ahmed Alaa",
  nickname: "Medo",
  title: "Senior Full-Stack & AI Engineer",
  tagline: "10+ years in backend systems, APIs and AI.",
  // Used for search results and link previews.
  summary:
    "Senior Full-Stack & AI Engineer with 10+ years building backend systems, APIs and web platforms across fintech, e-commerce and data products, now focused on LLM-powered applications and AI-assisted engineering.",
  about: [
    "I’m a full-stack and AI engineer based in Egypt. For over ten years, I’ve built backend systems, APIs and web platforms across fintech, e-commerce and data products. I now focus on LLM-powered applications and AI-assisted engineering.",
    "Today, I work on the Baltic Exchange’s maritime data platform through SAQAYA, building backend services and AI features.",
  ],
  email: "ahmed.alaa.eldin.hamdy@gmail.com",
  phone: "+201021194536",
  linkedinUrl: "https://linkedin.com/in/ahmedalaa100",
  gitlabUrl: "https://gitlab.com/AhmedMedo",
  githubUrl: "https://github.com/AhmedMedo",
  ignitraUrl: "https://ignitra.dev",
  // Served from /public. Replace the file to update the CV.
  cvUrl: "/Ahmed_Alaa.pdf",
  cvFileName: "Ahmed_Alaa.pdf",
};

export const aiWorkflow = {
  title: "How I build with AI",
  intro: "I don’t prompt and hope. I run a structured, agent-driven workflow with Claude Code.",
  steps: [
    { name: "Plan", description: "Break the work into small tasks with clear acceptance criteria." },
    { name: "Design", description: "Settle architecture and interfaces before any code is written." },
    { name: "Build", description: "Agents implement one verifiable slice at a time." },
    {
      name: "Review",
      description: "Review agents check the work, then I review every change myself before it ships.",
    },
  ],
  outcome: "The result: the speed of AI with the discipline of a senior engineer.",
};

export const workingWithMe = {
  title: "Working with me",
  items: [
    { label: "Availability", text: "Available to start immediately." },
    {
      label: "Hours",
      text: "09:00–17:00 Cairo time, flexible. Overlaps with European and Gulf business hours.",
    },
    { label: "Engagement", text: "Open to full-time and contract roles." },
    { label: "English", text: "Fluent, in writing and in meetings." },
    {
      label: "Remote",
      text: "Based in Egypt, working remotely with international teams since 2021.",
    },
  ],
};

export const education = {
  degree: "Bachelor of Computer and System Engineering",
  institution: "Ain Shams University",
  location: "Cairo, Egypt",
  startDate: "Aug 2012",
  endDate: "May 2016",
};

export const skillCategories: SkillCategory[] = [
  {
    label: "AI & LLM Engineering",
    skills: [
      "LLM application development",
      "Retrieval-Augmented Generation (RAG)",
      "Vector databases",
      "Embeddings",
      "AI agents",
      "Tool/function calling",
      "Prompt engineering",
      "Streaming AI chat",
      "Anthropic Claude API",
      "OpenAI API",
      "Google Gemini",
      "Vercel AI SDK",
      "LangChain",
      "Token usage tracking and cost control",
    ],
  },
  {
    label: "Claude & Agentic Development",
    skills: [
      "Claude Code",
      "CLAUDE.md project context",
      "Parallel sessions",
      "Model selection",
      "Agent-driven development workflow",
      "Planning, design, build and review agents",
      "MCP server development",
      "Model Context Protocol (MCP) integrations",
      "Cursor",
    ],
  },
  {
    label: "Languages",
    skills: [
      "Python",
      "TypeScript",
      "JavaScript",
      "PHP",
      "Node.js",
      "Go",
      "SQL",
      "C/C++",
      "HTML/CSS",
    ],
  },
  {
    label: "Backend",
    skills: [
      "FastAPI",
      "Django",
      "Laravel",
      "Symfony",
      "Phalcon",
      "CodeIgniter",
      "REST APIs",
      "OAuth2",
    ],
  },
  {
    label: "Frontend",
    skills: [
      "React",
      "Next.js",
      "Vue.js",
      "React Native",
      "Tailwind CSS",
    ],
  },
  {
    label: "Databases & Messaging",
    skills: [
      "PostgreSQL",
      "MySQL",
      "MongoDB",
      "Supabase",
      "Redis",
      "RabbitMQ",
    ],
  },
  {
    label: "Cloud & DevOps",
    skills: [
      "AWS (EC2, S3, Lambda, CloudFront, RDS)",
      "Docker",
      "Kubernetes",
      "Terraform",
      "Jenkins",
      "CI/CD",
      "Git",
      "Vercel",
    ],
  },
  {
    label: "Observability",
    skills: [
      "New Relic",
      "ELK",
      "Grafana",
    ],
  },
  {
    label: "Payments & CMS",
    skills: [
      "Stripe",
      "WordPress",
      "Shopify",
      "Magento",
    ],
  },
];

export const experience: ExperienceEntry[] = [
  {
    title: "Senior Software Engineer",
    company: "Baltic Exchange",
    via: "SAQAYA",
    location: "Remote",
    startDate: "Nov 2023",
    endDate: "Present",
    projects: [
      {
        name: "Baltic Data Platform (BDP) V1 & V2",
        description:
          "Build and maintain backend services and REST APIs in Python/FastAPI for a market data platform supporting benchmark submission workflows and maritime data operations.",
        responsibilities:
          "Developed AI-powered features using LLM technologies within the platform. Built scalable application components and contributed to the React frontend, with services containerized with Docker and deployed on cloud services.",
        tech: ["Python", "FastAPI", "React", "LLMs", "REST APIs", "Docker"],
      },
    ],
  },
  {
    title: "Senior Software Engineer",
    company: "XM",
    location: "Cyprus (Remote)",
    startDate: "Dec 2021",
    endDate: "Oct 2023",
    projects: [
      {
        name: "Promotions Engine",
        description: "Worked on a Symfony-based API and React dashboard for marketing campaigns.",
        responsibilities: "Upgraded the platform from Symfony 5.4 to Symfony 6 in collaboration with the DevOps team.",
        tech: [
          "Symfony 6/5.4",
          "React",
          "Node.js",
          "TypeScript",
          "Terraform",
          "New Relic",
          "AWS (S3, Lambda, EC2, CloudFront)",
          "Kubernetes",
          "Docker",
        ],
      },
    ],
  },
  {
    title: "Senior Software Engineer",
    company: "Sulfah",
    location: "Saudi Arabia",
    startDate: "Dec 2019",
    endDate: "Nov 2021",
    projects: [
      {
        name: "Microfinance Portal",
        description: "Built a Vue.js dashboard and Laravel API for loan management.",
        responsibilities: "Developed an ACL for role-based access control and redesigned the authentication flow.",
        tech: ["Laravel", "Vue.js", "OAuth2", "Node.js"],
      },
    ],
  },
  {
    title: "Senior Software Engineer",
    company: "Pentavalue",
    location: "Egypt",
    startDate: "Jan 2018",
    endDate: "Nov 2019",
    projects: [
      {
        name: "MEDawi (Pharmacy App)",
        description: "Medication reminder and tracking mobile app.",
        responsibilities: "Developed backend APIs in Symfony and implemented push notifications with Firebase.",
        tech: ["Symfony", "Firebase"],
      },
      {
        name: "ServU (Technician Booking)",
        description: "On-demand service booking platform.",
        responsibilities: "Built the booking engine and integrated a payment gateway.",
        tech: ["Symfony", "React Native"],
      },
    ],
  },
  {
    title: "Web Developer",
    company: "Fekra Computers",
    location: "Egypt",
    startDate: "Jul 2016",
    endDate: "Dec 2017",
    projects: [
      {
        name: "Khabar News Platform & Business Applications",
        description:
          "Developed and maintained web applications including content management systems and internal business solutions.",
        responsibilities:
          "Designed backend features, database-driven modules and APIs. Optimized application performance and supported production systems.",
        tech: ["PHP", "Laravel", "Symfony", "MySQL", "JavaScript", "HTML/CSS", "REST APIs"],
      },
    ],
  },
];

export const projects: PersonalProject[] = [
  {
    title: "Ignitra – AI-Native SaaS Boilerplate (Founder)",
    year: 2026,
    description:
      "Designed, built and launched solo an AI-native Next.js SaaS boilerplate sold as source code (ignitra.dev), developed end-to-end with a Claude Code-driven workflow. Implemented streaming AI chat with multi-provider support (Anthropic Claude, OpenAI, Gemini) switchable through a single environment variable. Built token usage tracking and usage-based billing on Stripe, with Supabase authentication and row-level security. Set up SEO, Google Search Console, GA4 and Vercel Analytics, and wrote product documentation and legal pages.",
    tech: ["Next.js 15", "TypeScript", "Supabase", "Stripe", "Vercel AI SDK"],
    caseStudy: {
      problem:
        "Developers and agencies building AI products for clients lose the first weeks of every project on the same groundwork: sign-in, payments, connecting an AI provider, and tracking what users consume. None of that is the product the client is paying for.",
      built:
        "A production-ready Next.js foundation with all of it in place: authentication, Stripe payments, streaming AI chat, token tracking and usage-based billing.",
      decisions: [
        {
          name: "Provider independence",
          text: "Claude, OpenAI and Gemini are switched with a single environment variable, so a client is never locked to one vendor.",
        },
        {
          name: "Cost visibility from day one",
          text: "Token usage is tracked and tied to billing, because AI cost is the first thing that breaks a product’s margins.",
        },
        {
          name: "Data isolation in the database",
          text: "Supabase row-level security protects each customer’s data at the data layer, not only in application code.",
        },
      ],
      closingLabel: "Where it stands",
      closing: "Live at ignitra.dev and sold as source code. Designed, built and launched solo.",
    },
  },
  {
    title: "MCP Server for Tap Payments Integration",
    year: 2026,
    description:
      "Built an MCP server for the Tap Payments platform that lets AI coding assistants add payment integration to a merchant’s website. It replaces hand-written API and SDK integration code by injecting a ready, working payment component directly into the site.",
    tech: ["Model Context Protocol", "Tap Payments API", "Tap Payments SDK"],
    caseStudy: {
      problem:
        "A merchant who wants to accept payments on their website has to read the API documentation, install the SDK, then write and debug the integration by hand. It is slow, and mistakes in payment code are costly.",
      built:
        "An MCP server for the Tap Payments platform that lets an AI coding assistant add the payment integration itself.",
      decisions: [
        {
          name: "A ready component, not generated code",
          text: "The server injects a ready, working payment component instead of having the assistant write raw API calls. Generated payment code can differ every time and hide mistakes. A ready component is the same proven integration every time.",
        },
      ],
      closingLabel: "Why it matters",
      closing: "Payment integration changes from a development task into a single request.",
    },
  },
  {
    title: "TAS (Accounting/ERP)",
    year: 2024,
    description:
      "Developed a multi-tenant accounting and ERP platform supporting customer accounts, business workflows, and financial operations. Implemented e-invoice integration features and supported API-based financial transactions.",
    tech: ["Laravel", "Node.js", "MySQL", "AWS EC2", "Vue.js"],
  },
  {
    title: "Giftit & Ewysh (Zone1 Side Project)",
    year: 2023,
    description:
      "Led development activities, designed features, and delivered required application functionality. Integrated application components, improved workflows, and enhanced system usability.",
    tech: ["Laravel", "Node.js", "React", "Vue.js", "MySQL", "AWS EC2"],
  },
  {
    title: "Zone1",
    year: 2021,
    description:
      "Led the team developing a multi-tenant ecard system and presented the application to clients. Developed the ecard sending engine, delivering over 10,000 emails to recipients.",
    tech: ["Laravel", "MySQL", "AWS EC2", "AWS RDS", "JavaScript"],
  },
  {
    title: "Telgani – Car Rental Platform",
    year: 2021,
    description:
      "Developed backend services and APIs for a scalable vehicle booking and rental platform. Optimized database queries and improved application performance.",
    tech: ["Laravel", "React"],
  },
  {
    title: "Brimore – Go-To-Market Platform",
    year: 2021,
    description:
      "Developed backend services supporting supplier, customer, and transaction workflows. Implemented business logic and API integrations for platform operations.",
    tech: ["Laravel", "React"],
  },
  {
    title: "Sabq Newspaper",
    year: 2020,
    description:
      "Migrated MongoDB data structures into JSON format and prepared content integration for the new CMS.",
    tech: ["Laravel", "Symfony", "MongoDB"],
  },
  {
    title: "Trustsec",
    year: 2019,
    description:
      "Developed and customized a WordPress-based e-commerce website for security product sales.",
    tech: ["PHP", "WordPress"],
  },
];
