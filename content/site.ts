// All site-wide copy and facts. Source: FABLE_BRIEF.md sections 5–6, PLAN.md section 4.

export const PHOTO_SRC = "/images/kaushtubham.jpg"; // swap this file to change the headshot

export const site = {
  name: "Kaushtubham Shukla",
  title: "Kaushtubham Shukla — Backend Engineer",
  description:
    "Backend engineer building job schedulers, APIs and ML-backed services in Java, Spring Boot and Python. Projects, experience and résumé.",
  url: "https://kaushtubham-portfolio.vercel.app",
  email: "kaushtubhams@gmail.com",
  location: "Bhopal, India",
  linkedin: "https://www.linkedin.com/in/kaushtubhamshukla",
  github: "https://github.com/Kaushtubha",
  resume: "/resume.pdf",
};

export const hero = {
  label: "Open to backend, full-stack and SDE roles · Graduating May 2027",
  headline: ["Backends that keep running", "when a worker dies."],
  support:
    "I’m Kaushtubham Shukla, a backend engineer finishing a B.Tech in Computer Science (AI & ML) at VIT Bhopal. I build job schedulers, APIs and ML-backed services in Java, Spring Boot and Python, and I deploy them.",
  caption: "A working model of OptiQueue: 10 jobs in, 9 complete, 1 quarantined",
  callouts: [
    {
      n: "01",
      tag: "Sort",
      title: "Earliest deadline first.",
      body: "Every job is ranked by priority and deadline in a min-heap. Dispatch takes under 1.2 ms.",
    },
    {
      n: "02",
      tag: "Lock",
      title: "One worker per job.",
      body: "A Redis lock and a version check stop two workers from running the same job. Lock acquisition takes under 8 ms.",
    },
    {
      n: "03",
      tag: "Recover",
      title: "A worker dies. The job doesn’t.",
      body: "Heartbeats stop, a watchdog notices within 10 seconds, and the job goes back in the queue.",
    },
    {
      n: "04",
      tag: "Quarantine",
      title: "Bad jobs get set aside.",
      body: "After 5 failed retries a job moves to a dead-letter queue instead of taking the system down.",
    },
  ],
};

export const positioning = {
  statement: "I build things that work in production, not just on localhost.",
  paragraph:
    "Three internships, six documented projects, five of them live. I’ve automated data pipelines that process 10,000+ records a day, built ERP reporting over a 197,975-row dataset, and written a distributed job engine from scratch.",
  facts: [
    { value: "10,000+", label: "logistics records processed daily (Infotact Solutions)" },
    { value: "~60%", label: "less processing time on that pipeline" },
    { value: "197,975", label: "rows in the Vendiman reporting dataset" },
    { value: "5", label: "projects live right now" },
  ],
};

export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Java", "Python", "SQL", "JavaScript", "TypeScript"] },
  {
    group: "Backend & APIs",
    items: ["Spring Boot", "REST APIs", "JWT", "Node.js", "Express.js", "FastAPI", "Flask"],
  },
  { group: "Databases", items: ["PostgreSQL", "MongoDB", "Redis", "Qdrant"] },
  {
    group: "Tools & cloud",
    items: ["Git", "GitHub Actions", "CI/CD", "Docker", "Postman", "Oracle Cloud", "Vercel", "Render"],
  },
  {
    group: "AI & ML",
    items: ["CatBoost", "Random Forest", "YOLOv8", "PyTorch", "OpenCLIP", "LangChain (RAG)"],
  },
  { group: "Frontend", items: ["React.js", "Next.js", "HTML", "CSS", "Tailwind CSS"] },
];

export const achievements = [
  {
    title: "Top 5 finalist, NASSCOM × Gnani.ai Hackathon.",
    body: "Reached the final five teams and received a pre-placement interview offer.",
  },
  { title: "Core member, event management, EV Club, VIT.", body: "" },
];

export type Cert = { name: string; issuer: string; href?: string };
export const certifications: Cert[] = [
  {
    name: "Cloud Computing",
    issuer: "IIT Kharagpur (NPTEL, Elite)",
    href: "https://archive.nptel.ac.in/content/noc/NOC25/SEM1/Ecertificates/106/noc25-cs11/Course/NPTEL25CS11S104730025404238649.pdf",
  },
  { name: "Introduction to Internet of Things", issuer: "IIT Kharagpur (NPTEL, Elite)", href: "/certificates/nptel-iot.pdf" },
  {
    name: "Applied Machine Learning in Python",
    issuer: "University of Michigan",
    href: "https://www.coursera.org/account/accomplishments/verify/4HR6BY3RTADG",
  },
];

export const contact = {
  label: "Status: Completed",
  headline: "Got a backend that needs to stay up?",
  footer: "© 2026 Kaushtubham Shukla · Bhopal, India",
};

export const moreLinks = [
  { label: "Vitto loan portal", href: "https://vitto-loan-portal-ctra.vercel.app/" },
  { label: "Lexi legal assistant", href: "https://asklexi.vercel.app/" },
  { label: "VectorFlow engine", href: "https://vectorflow-engine.vercel.app" },
  { label: "All repositories on GitHub", href: "https://github.com/Kaushtubha?tab=repositories" },
];
