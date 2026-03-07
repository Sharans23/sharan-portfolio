export interface Project {
  id: string;
  name: string;
  description: string;
  tech: string[];
  link?: string;
  github?: string;
  details: string;
}

export const projects: Project[] = [
  {
    id: "stockflow",
    name: "StockFlow",
    description: "Full-stack WMS with OAuth, real-time tracking, and predictive demand forecasting.",
    tech: ["React.js", "MongoDB", "Tailwind CSS", "ShadCN", "Node.js", "OAuth", "Gemini(ARIMA)"],
    github: "https://github.com/Sharans23",
    details: "Built a full-stack WMS with OAuth authentication, real-time delivery tracking via Google Maps API, and automated order logging using Google Sheets API. Integrated QR code-based inventory tracking and Gemini API for predictive demand forecasting."
  },
  {
    id: "educare",
    name: "EduCare",
    description: "AI-powered student-teacher platform with automated evaluation and roadmap generation.",
    tech: ["React", "Material-UI", "NodeJS", "Gemini", "Tesseract"],
    github: "https://github.com/Sharans23",
    details: "A student-teacher platform featuring AI-driven question paper generation, Gemini-AI based answer evaluator, and material recommendations using web crawling. Reduces manual intervention in academic evaluation."
  },
  {
    id: "code_colab",
    name: "Code Colab",
    description: "Real-time collaborative web-based IDE with integrated AI Copilot.",
    tech: ["React.js", "Tailwind", "Node.js", "Socket.io", "Express.js"],
    github: "https://github.com/Sharans23",
    details: "Web-based IDE supporting multi-user code editing across multiple files. Features real-time group chatting, collaborative drawing, and an AI-powered Copilot for code generation."
  }
];

export const skills = {
  Languages: ["C", "Python", "Java", "Javascript"],
  Industry: ["Data Structures and Algorithms (DSA)", "SQL", "GitHub", "Postman", "API's"],
  WebDev: ["React.js", "Next.js", "Node.js", "MUI", "AWS", "MongoDB", "Express", "Tailwind CSS", "HTML", "CSS", "Figma"],
  SoftSkills: ["Problem-solving", "Management", "Leadership", "Teamwork", "Communication"]
};

export interface Experience {
  id: string;
  company: string;
  role: string;
  duration: string;
  location: string;
  details: string;
  tech: string[];
}

export const experiences: Experience[] = [
  {
    id: "quickyearning",
    company: "Quickyearning Pvt Ltd",
    role: "Technical Team Lead",
    duration: "November 2024 - February 2025",
    location: "Marol, Mumbai",
    details: "Architected and delivered 2 production-grade web applications. Led a cross-functional team of 17 developers. Collaborated with directors to align business risks with technology solutions.",
    tech: ["React.js", "Node.js", "REST APIs", "Agile"]
  },
  {
    id: "phillip_capital",
    company: "Phillip Capital Pvt Ltd",
    role: "UI/UX Developer",
    duration: "June - August 2024",
    location: "Lower Parel, Mumbai",
    details: "Enhanced Phillip9 digital trading platform. Created wireframes, information architectures, and optimized user flows. Gained exposure to financial architecture and workflows.",
    tech: ["Figma", "Strategy", "UI/UX", "Financial Tech"]
  }
];

export const achievements = [
  "Winner in HackNiche 3.0 Hackathon among 40+ teams",
  "Authored research paper: Predicting Foreign Direct Investment (FDI) Using Economic Indicators",
  "Completed Technology Job Simulation certification by Deloitte",
  "Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate"
];

export const positions = [
  {
    org: "DJ Unicode",
    role: "Front-end and Design Mentor",
    details: "Guided learners, planned sessions, and ensured structured learning workflows."
  },
  {
    org: "DJSCE ACM",
    role: "Vice Chairperson Operations",
    details: "Managed operations strategy, event execution, and cross-team coordination."
  },
  {
    org: "DJ MUNSOC",
    role: "Vice Chairperson Events and Tech",
    details: "Organized large scale events, ensuring stakeholder communication and execution control."
  }
];
