import { projects, skills, experiences, achievements, positions } from "@/data/portfolio";

export type CommandResponse = {
  output: string;
  type: "text" | "error" | "success" | "list" | "info";
  data?: string | { ai: boolean; query: string } | null;
  newPath?: string;
};

const HELP_MESSAGE = `
Available commands:
  ls           - List directory contents
  cd <dir>     - Change directory
  help         - Display this message
  about        - About Sharan Shetty
  achievements - View awards and certifications
  positions    - Leadership and responsibility
  typing       - Start typing speed test
  resume       - Preview and download resume
  ai <query>   - Ask AI assistant about Sharan
  clear        - Clear the terminal
`;

const ABOUT_MESSAGE = `
Sharan Shetty
-------------
Role:       Software Developer
Education:  Dwarkadas J. Sanghvi College of Engineering (B.Tech CS, 2026)
CGPA:       8.85
Location:   Mumbai, India
Contact:    sharan.shetty2309@gmail.com
Socials:    GitHub:   https://github.com/Sharans23 
            LinkedIn: https://www.linkedin.com/in/sharan-shetty-071a4a242/

Interests:  Distributed Systems, Large Language Models, AI, Fintech Engineering, Web Development
`;

export const handleCommand = (input: string, currentPath: string): CommandResponse => {
  const [cmd, ...args] = input.trim().split(/\s+/);
  
  // Normalize path parts by stripping leading ~ and splitting
  const parts = currentPath.replace(/^~\/?/, "").split("/").filter(Boolean);

  switch (cmd.toLowerCase()) {
    case "help":
      return { output: HELP_MESSAGE, type: "info" };

    case "ls":
      // Root
      if (parts.length === 0) {
        return { output: "projects/  skills/  experiences/  about.txt  achievements.txt  positions.txt", type: "list" };
      }
      // ~/projects
      if (parts[0] === "projects" && parts.length === 1) {
        const list = projects.map(p => p.id).join("  ");
        return { output: `${list}\n\n\x1b[33m[ HINT ] Type a project name (e.g., '${projects[0].id}') to view details.\x1b[0m`, type: "list" };
      }
      // ~/experiences
      if (parts[0] === "experiences" && parts.length === 1) {
        const list = experiences.map(e => e.id).join("  ");
        return { output: `${list}\n\n\x1b[33m[ HINT ] Type a company name (e.g., '${experiences[0].id}') to view details.\x1b[0m`, type: "list" };
      }
      // ~/skills
      if (parts[0] === "skills" && parts.length === 1) {
        return { output: Object.keys(skills).map(s => `${s}/`).join("  "), type: "list" };
      }
      // ~/skills/<category>
      if (parts[0] === "skills" && parts[1]) {
        const category = parts[1] as keyof typeof skills;
        if (skills[category]) {
          return { output: skills[category].join("  "), type: "list" };
        }
      }
      return { output: "", type: "text" };

    case "cd":
      const target = args[0];
      if (!target || target === "~") return { output: "", newPath: "~", type: "text" };
      
      if (target === "..") {
        if (parts.length === 0) return { output: "", type: "text" };
        const newParts = parts.slice(0, -1);
        return { output: "", newPath: newParts.length ? `~/${newParts.join("/")}` : "~", type: "text" };
      }

      // From root
      if (parts.length === 0) {
        if (target === "projects") return { output: "", newPath: "~/projects", type: "text" };
        if (target === "skills") return { output: "", newPath: "~/skills", type: "text" };
        if (target === "experiences") return { output: "", newPath: "~/experiences", type: "text" };
      }

      // From ~/projects: Allow cd <project> to show details and move to root of projects
      if (parts[0] === "projects" && parts.length === 1) {
        const project = projects.find(p => p.id === target);
        if (project) {
          const separator = "-".repeat(project.name.length);
          return { output: `\x1b[34m${project.name}\x1b[0m\n${separator}\n${project.description}\n\nTech: ${project.tech.join(", ")}\n\n${project.details}${project.github ? `\n\nGitHub: ${project.github}` : ""}`, type: "success" };
        }
      }

      // From ~/experiences
      if (parts[0] === "experiences" && parts.length === 1) {
        const exp = experiences.find(e => e.id === target);
        if (exp) {
          const separator = "-".repeat(exp.company.length);
          return { output: `\x1b[34m${exp.company}\x1b[0m\n${separator}\nRole: ${exp.role}\nDuration: ${exp.duration}\nLocation: ${exp.location}\n\n${exp.details}\n\nTech: ${exp.tech.join(", ")}`, type: "success" };
        }
      }

      // From ~/skills
      if (parts[0] === "skills" && parts.length === 1) {
        if (Object.keys(skills).includes(target)) {
          return { output: "", newPath: `~/skills/${target}`, type: "text" };
        }
      }

      return { output: `bash: cd: ${target}: No such directory`, type: "error" };

    case "cat":
      const file = args[0];
      if (!file) return { output: "cat: missing file operand", type: "error" };
      if (parts.length === 0) {
        if (file === "about.txt") return { output: ABOUT_MESSAGE, type: "text" };
        if (file === "achievements.txt") return { output: achievements.join("\n- "), type: "success" };
        if (file === "positions.txt") return { output: positions.map(p => `${p.role} at ${p.org}\n  ${p.details}`).join("\n\n"), type: "success" };
      }
      return { output: `cat: ${file}: No such file`, type: "error" };

    case "about":
      return { output: ABOUT_MESSAGE, type: "text" };

    case "achievements":
      return { output: achievements.map(a => `\x1b[32m*\x1b[0m ${a}`).join("\n"), type: "success" };

    case "positions":
      return { output: positions.map(p => `\x1b[34m${p.role}\x1b[0m @ \x1b[33m${p.org}\x1b[0m\n${p.details}`).join("\n\n"), type: "success" };

    case "whoami":
      return { output: "guest@sharan-portfolio", type: "text" };

    case "sudo":
      if (args[0] === "hire") {
        return { output: "Permission granted. Welcome to the team.", type: "success", data: "hired" };
      }
      if (args[0] === "admin") {
        return { output: "ACCESS RESTRICTED. INITIALIZING ADMIN OVERRIDE...", type: "info", data: "admin_auth" };
      }
      return { output: "sudo: permission denied", type: "error" };

    case "resume":
      return { output: "Opening sequence initiated...", type: "success", data: "resume" };

    case "typing":
      return { output: "Initializing typing test...", type: "success", data: "typing" };

    case "ai":
      return { output: "Searching knowledge base...", type: "info", data: { ai: true, query: args.join(" ") } };

    case "clear":
      return { output: "", type: "text" };

    default:
      if (!cmd) return { output: "", type: "text" };
      
      // Accessibility Override: If in projects, check if command is a project name
      if (parts[0] === "projects" && parts.length === 1) {
        const project = projects.find(p => p.id === cmd.toLowerCase());
        if (project) {
          const separator = "-".repeat(project.name.length);
          return { output: `\x1b[34m${project.name}\x1b[0m\n${separator}\n${project.description}\n\nTech: ${project.tech.join(", ")}\n\n${project.details}${project.github ? `\n\nGitHub: ${project.github}` : ""}`, type: "success" };
        }
      }

      // Accessibility Override: If in experiences, check if command is a company id
      if (parts[0] === "experiences" && parts.length === 1) {
        const exp = experiences.find(e => e.id === cmd.toLowerCase());
        if (exp) {
          const separator = "-".repeat(exp.company.length);
          return { output: `\x1b[34m${exp.company}\x1b[0m\n${separator}\nRole: ${exp.role}\nDuration: ${exp.duration}\nLocation: ${exp.location}\n\n${exp.details}\n\nTech: ${exp.tech.join(", ")}`, type: "success" };
        }
      }
      return { output: `sh: command not found: ${cmd}`, type: "error" };
  }
};
