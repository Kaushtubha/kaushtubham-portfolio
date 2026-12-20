// Source: Kaushtubhamshukla_resume.pdf (dates and titles), LinkedIn export (GSSoC only).

export type Job = {
  role: string;
  company: string;
  place: string;
  dates: string;
  body: string;
  certificate?: string;
};

export const experience: Job[] = [
  {
    role: "Software Development Intern",
    company: "Vendiman Private Limited",
    place: "Bhopal",
    dates: "Jul 2026 – Aug 2026",
    certificate: "https://drive.google.com/file/d/1Khb4NsmyU9Yd06oeecymnl4OaAJjeERZ/view?usp=sharing",
    body: "Developed and tested ERP and sales-analytics features for vending operations: procurement and goods-receipt tracking, machine stock audits, and reporting over a 197,975-row transaction dataset.",
  },
  {
    role: "Backend Engineering Intern",
    company: "Antilabs",
    place: "Indore",
    dates: "May 2026 – Aug 2026",
    certificate: "https://drive.google.com/file/d/1fBEHFshMFGjD5PbG0DiZkygKM6CO4LWU/view?usp=sharing",
    body: "Built and integrated REST APIs and backend services. Worked on authentication, authorization and input validation, and fixed backend issues to improve system stability.",
  },
  {
    role: "Data Associate Intern, Python & Backend Development",
    company: "Infotact Solutions",
    place: "Remote",
    dates: "Nov 2025 – Feb 2026",
    certificate: "https://drive.google.com/file/d/1nAu07vtjw-73vlDsp5cX5FldrW2RmPZ1/view?usp=sharing",
    body: "Wrote Python scripts that process 10,000+ logistics records a day, cutting processing time by about 60%. Built reusable validation utilities and worked with SQL pricing tables to improve data accuracy.",
  },
  {
    role: "AI & Open Source Contributor",
    company: "GirlScript Summer of Code 2026",
    place: "Remote",
    dates: "May 2026 – present",
    body: "Selected from 5,000+ applicants for the Open Source and AI Agents tracks. Merged 3+ pull requests in the first month on AI-agent workflows and FastAPI backend features.",
  },
];

export const education = {
  degree: "B.Tech, Computer Science Engineering (AI & ML specialization)",
  school: "Vellore Institute of Technology",
  dates: "Sep 2023 – May 2027",
};
