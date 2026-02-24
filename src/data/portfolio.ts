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
    id: "warehouse_management",
    name: "Warehouse Management System",
    description: "An AI-powered inventory tracking system with real-time stock monitoring.",
    tech: ["Next.js", "Express", "PostgreSQL", "OpenAI"],
    github: "https://github.com/sharan/warehouse-ai",
    details: "This project uses a custom LLM-based agent to predict stock-outs. Built with a distributed architecture using RabbitMQ for event-driven updates."
  },
  {
    id: "student_ai_portal",
    name: "Student AI Learning Portal",
    description: "Personalized learning platform that adapts to student performance.",
    tech: ["React", "Python", "FastAPI", "TensorFlow"],
    github: "https://github.com/sharan/student-portal",
    details: "The core engine uses a Knowledge Tracing model implemented in PyTorch to track student mastery levels across different topics."
  },
  {
    id: "fdi_prediction",
    name: "FDI Prediction Model",
    description: "Macroeconomic analysis tool for predicting Foreign Direct Investment trends.",
    tech: ["Python", "Scikit-learn", "Pandas", "Matplotlib"],
    github: "https://github.com/sharan/fdi-ml",
    details: "The model achieved a 92% R-squared score using a Gradient Boosting Regressor trained on 20 years of World Bank data."
  }
];

export const skills = {
  Languages: ["TypeScript", "JavaScript", "Python", "Java", "C++", "SQL"],
  Backend: ["Node.js", "Express", "FastAPI", "Spring Boot", "PostgreSQL", "MongoDB"],
  AI_ML: ["PyTorch", "TensorFlow", "Scikit-learn", "NLTK", "OpenAI API"],
  Tools: ["Git", "Docker", "AWS", "Vercel", "Linux", "Kubernetes"]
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
    id: "fintech_labs",
    company: "FinTech Innovations Lab",
    role: "Senior Frontend Engineer",
    duration: "2023 - Present",
    location: "Bangalore, IN",
    details: "Leading the development of a high-frequency trading dashboard. Optimized React re-renders by 40% and implemented real-time WebSocket data visualization.",
    tech: ["React", "TypeScript", "D3.js", "WebSockets", "Node.js"]
  },
  {
    id: "ml_research_center",
    company: "Global ML Research Center",
    role: "ML Research Intern",
    duration: "2022 - 2023",
    location: "Remote",
    details: "Collaborated on transformer-based models for financial sentiment analysis. Improved model accuracy by 15% through custom loss function implementation.",
    tech: ["Python", "PyTorch", "HuggingFace", "Pandas", "AWS"]
  }
];
