"use client";

import { useEffect, useRef, useState } from "react";
import { Terminal as XTerm } from "xterm";
import { FitAddon } from "xterm-addon-fit";
import { WebLinksAddon } from "xterm-addon-web-links";
import "xterm/css/xterm.css";
import { handleCommand } from "@/lib/commandHandler";
import confetti from "canvas-confetti";
import StatusBar from "./StatusBar";
import ResumeViewer from "./ResumeViewer";
import { AnimatePresence } from "framer-motion";

interface Visitor {
  id: string;
  created_at: string;
  name: string;
  location: string;
  device: string;
  browser: string;
  os: string;
  screen_resolution: string;
  path: string;
  query_params: Record<string, unknown>;
}

const TYPING_SENTENCES = [
  "The quick brown fox jumps over the lazy dog.",
  "System-level engineering requires deep understanding of kernels.",
  "Distributed systems are hard because of consensus and network partition.",
  "Next.js and React are the modern way to build performant web applications.",
  "Artificial Intelligence is transforming the way we write and ship code."
];

export default function Terminal() {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);
  
  // Use state for UI updates, but refs for logical execution in effects
  const [currentPath, _setCurrentPath] = useState("~");
  const pathRef = useRef("~");
  
  const [showResume, setShowResume] = useState(false);
  
  const gameRef = useRef<{ active: boolean; sentence: string; startTime: number; currentInput: string }>({
    active: false,
    sentence: "",
    startTime: 0,
    currentInput: ""
  });

  const adminRef = useRef<{ active: boolean; password: string }>({ active: false, password: "" });
  
  const history = useRef<string[]>([]);
  const historyIndex = useRef(-1);

  const setPath = (path: string) => {
    pathRef.current = path;
    _setCurrentPath(path);
  };

  const getPrompt = (path: string) => `\x1b[32msharan@portfolio\x1b[0m:\x1b[34m${path}\x1b[0m$ `;

  const aiHistoryRef = useRef<{ role: "user" | "model"; parts: { text: string }[] }[]>([]);


  // Visitor Tracking
  useEffect(() => {
    const trackVisitor = async () => {
      try {
        // Capture browser/device info
        const ua = navigator.userAgent;
        const browser = ua.match(/(firefox|msie|trident|chrome|safari|edg|opr)/i)?.[0] || "Unknown";
        const os = ua.match(/(windows|macintosh|linux|android|ios|iphone|ipad)/i)?.[0] || "Unknown";
        const screen = `${window.screen.width}x${window.screen.height}`;

        // Fetch location (approximate)
        let location = "Unknown";
        try {
          const locRes = await fetch("https://ipapi.co/json/");
          const locData = await locRes.json();
          location = `${locData.city}, ${locData.country_name}`;
        } catch {
          console.error("Location fetch failed");
        }

        // Send to analytics API
        const response = await fetch("/api/analytics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "Guest",
            location,
            device: ua,
            browser,
            os,
            screen,
            path: window.location.pathname,
            query: Object.fromEntries(new URLSearchParams(window.location.search))
          })
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error("Analytics API failed:", errorData.error);
        }
      } catch (error) {
        console.error("Analytics capture failed", error);
      }
    };

    trackVisitor();
  }, []);

  useEffect(() => {
    if (!terminalRef.current) return;

    const fetchVisitors = async (term: XTerm, password: string) => {
      term.writeln("\n\x1b[34m[ FETCHING VISITOR LOGS... ]\x1b[0m");
      try {
        const res = await fetch("/api/admin/visitors", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password })
        });

        const data = await res.json();
        if (data.error) {
          term.writeln(`\x1b[31m[ ERROR ] ${data.error}\x1b[0m`);
        } else if (data.visitors) {
          term.writeln("\x1b[32m[ SUCCESS ] LOGS RETRIEVED.\x1b[0m\n");
          term.writeln("DATE       | TIME     | LOCATION           | BROWSER      | OS");
          term.writeln("-".repeat(70));
          data.visitors.slice(0, 10).forEach((v: Visitor) => {
            const createdAt = new Date(v.created_at);
            const date = createdAt.toLocaleDateString();
            const time = createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const loc = (v.location || "Unknown").padEnd(18).slice(0, 18);
            const browser = (v.browser || "Unknown").padEnd(12).slice(0, 12);
            const os = (v.os || "Unknown").padEnd(10).slice(0, 10);
            term.writeln(`${date} | ${time.padEnd(8)} | ${loc} | ${browser} | ${os}`);
          });
          if (data.visitors.length > 10) {
            term.writeln(`\n\x1b[33m+ ${data.visitors.length - 10} more entries...\x1b[0m`);
          }
        }
      } catch {
        term.writeln("\x1b[31m[ ERROR ] Failed to connect to secure server.\x1b[0m");
      }
      term.write("\n" + getPrompt(pathRef.current));
    };

    const handleAiQuery = async (term: XTerm, query: string) => {
      if (!query) {
        term.writeln("\x1b[31m[ ERROR ] Please provide a query for the AI.\x1b[0m Usage: ai <your question>");
        term.write(getPrompt(pathRef.current));
        return;
      }

      term.writeln("\x1b[34m[ AI ] Analyzing request...\x1b[0m");
      
      try {
        const response = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: query, history: aiHistoryRef.current }),
        });

        const data = await response.json();

        if (data.error) {
          term.writeln(`\x1b[31m[ ERROR ] ${data.error}\x1b[0m`);
        } else if (data.text) {
          term.writeln(`\r\n\x1b[32m[ AI ]\x1b[0m ${data.text}\n`);
          
          const newHistory: { role: "user" | "model"; parts: { text: string }[] }[] = [
            ...aiHistoryRef.current,
            { role: "user" as const, parts: [{ text: query }] },
            { role: "model" as const, parts: [{ text: data.text }] }
          ];
          
          aiHistoryRef.current = newHistory;
        }
      } catch {
        term.writeln("\x1b[31m[ ERROR ] Connection to neural link lost.\x1b[0m");
      }

      term.write(getPrompt(pathRef.current));
    };

    const term = new XTerm({
      cursorBlink: true,
      theme: {
        background: "#0a0a0a",
        foreground: "#00ff9f",
        cursor: "#00ff9f",
        selectionBackground: "rgba(0, 255, 159, 0.3)",
      },
      fontFamily: 'var(--font-jetbrains-mono), monospace',
      fontSize: 14,
      convertEol: true,
      cursorStyle: 'block',
    });

    const fitAddon = new FitAddon();
    const webLinksAddon = new WebLinksAddon();
    term.open(terminalRef.current);
    term.loadAddon(fitAddon);
    term.loadAddon(webLinksAddon);
    fitAddon.fit();

    term.writeln("\x1b[32mWelcome to Sharan's Kernel Shell v2.2\x1b[0m");
    term.writeln("Type \x1b[33m'help'\x1b[0m to see available commands.\n");
    term.write(getPrompt(pathRef.current));

    let currentInput = "";

    term.onData((data) => {
      const code = data.charCodeAt(0);

      // Admin Auth Logic
      if (adminRef.current.active) {
        if (code === 13) { // Enter
          term.write("\r\n");
          const pwd = adminRef.current.password;
          adminRef.current = { active: false, password: "" };
          fetchVisitors(term, pwd);
        } else if (code === 127) { // Backspace
          if (adminRef.current.password.length > 0) {
            adminRef.current.password = adminRef.current.password.slice(0, -1);
            term.write("\b \b");
          }
        } else if (code >= 32) {
          adminRef.current.password += data;
          term.write("*");
        }
        return;
      }

      // Typing Game Logic
      if (gameRef.current.active) {
        if (code === 13) { // Enter
          const endTime = Date.now();
          const duration = (endTime - gameRef.current.startTime) / 1000 / 60;
          const words = gameRef.current.sentence.split(/\s+/).length;
          const wpm = Math.round(words / duration);
          
          term.write("\r\n");
          if (gameRef.current.currentInput === gameRef.current.sentence) {
            term.writeln(`\x1b[32m[ ACCESS GRANTED ]\x1b[0m WPM: \x1b[33m${wpm}\x1b[0m`);
            confetti({ particleCount: 100, spread: 50, colors: ["#00ff9f"] });
          } else {
            term.writeln("\x1b[31m[ ACCESS DENIED ]\x1b[0m Buffer mismatch detected.");
          }
          
          gameRef.current = { active: false, sentence: "", startTime: 0, currentInput: "" };
          currentInput = "";
          term.write("\n" + getPrompt(pathRef.current));
        } else if (code === 127) { // Backspace
          if (gameRef.current.currentInput.length > 0) {
            gameRef.current.currentInput = gameRef.current.currentInput.slice(0, -1);
            term.write("\b \b");
          }
        } else if (code >= 32) {
          const char = data;
          const index = gameRef.current.currentInput.length;
          const expectedChar = gameRef.current.sentence[index];
          
          gameRef.current.currentInput += char;
          
          if (char === expectedChar) {
            term.write(`\x1b[32m${char}\x1b[0m`); // Green for correct
          } else {
            term.write(`\x1b[31m${char}\x1b[0m`); // Red for incorrect
          }
        }
        return;
      }

      // Normal Terminal Logic
      if (code === 13) { // Enter
        term.write("\r\n");
        const response = handleCommand(currentInput, pathRef.current);
        
        if (currentInput.trim().toLowerCase() === "clear") {
          term.clear();
        } else if (response.output) {
          if (response.type === "error") {
            term.writeln(`\x1b[31m${response.output}\x1b[0m`);
          } else if (response.type === "success") {
            term.writeln(`\x1b[32m${response.output}\x1b[0m`);
            if (response.data === "hired") {
              confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: ["#00ff9f", "#008f5a", "#ffffff"] });
            } else if (response.data === "resume") {
              term.writeln("Mounting document viewer...");
              setTimeout(() => setShowResume(true), 1000);
            } else if (response.data === "typing") {
              const sentence = TYPING_SENTENCES[Math.floor(Math.random() * TYPING_SENTENCES.length)];
              term.writeln("\n\x1b[33m[ SYSTEM CHALLENGE ] TYPE THE FOLLOWING BUFFER:\x1b[0m");
              term.writeln(`\x1b[34m"${sentence}"\x1b[0m\n`);
              gameRef.current = { active: true, sentence, startTime: Date.now(), currentInput: "" };
              currentInput = "";
              return;
            }
          } else if (response.type === "info") {
            term.writeln(`\x1b[33m${response.output}\x1b[0m`);
            if (response.data && typeof response.data === "object" && "ai" in response.data) {
              handleAiQuery(term, response.data.query);
              currentInput = "";
              return;
            }
            if (response.data === "admin_auth") {
              term.write("\x1b[33mENTER ADMIN PASSWORD: \x1b[0m");
              adminRef.current = { active: true, password: "" };
              currentInput = "";
              return;
            }
          } else {
            term.writeln(response.output);
          }
        }

        if (response.newPath) {
          setPath(response.newPath);
        }

        if (currentInput.trim()) {
          history.current.unshift(currentInput);
          historyIndex.current = -1;
        }

        currentInput = "";
        term.write(getPrompt(pathRef.current));
      } else if (code === 127) { // Backspace
        if (currentInput.length > 0) {
          currentInput = currentInput.slice(0, -1);
          term.write("\b \b");
        }
      } else if (data === "\x1b[A") { // Up arrow
        if (historyIndex.current < history.current.length - 1) {
          historyIndex.current++;
          const prev = history.current[historyIndex.current];
          term.write("\b \b".repeat(currentInput.length));
          currentInput = prev;
          term.write(currentInput);
        }
      } else if (data === "\x1b[B") { // Down arrow
        if (historyIndex.current > 0) {
          historyIndex.current--;
          const prev = history.current[historyIndex.current];
          term.write("\b \b".repeat(currentInput.length));
          currentInput = prev;
          term.write(currentInput);
        } else if (historyIndex.current === 0) {
          historyIndex.current = -1;
          term.write("\b \b".repeat(currentInput.length));
          currentInput = "";
        }
      } else if (code < 32) {
        // Control characters
      } else {
        currentInput += data;
        term.write(data);
      }
    });

    xtermRef.current = term;

    const handleResize = () => fitAddon.fit();
    window.addEventListener("resize", handleResize);

    // Initial fit
    setTimeout(handleResize, 100);

    return () => {
      window.removeEventListener("resize", handleResize);
      term.dispose();
    };
  }, []); // Only run once on mount

  return (
    <div className="w-full h-full flex flex-col p-2 md:p-6 bg-background relative overflow-hidden" onClick={() => xtermRef.current?.focus()}>
      <div className="flex-1 flex flex-col md:flex-row gap-4">
        {/* Main Terminal Pane */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between mb-2 px-4 py-2 bg-secondary/50 rounded-t-lg border-b border-border shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500/50" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
              <div className="w-3 h-3 rounded-full bg-green-500/50" />
              <span className="ml-4 text-[10px] md:text-xs text-muted-foreground uppercase tracking-widest truncate max-w-[150px]">
                guest@sharan: {currentPath}
              </span>
            </div>
            <StatusBar />
          </div>
          <div 
            ref={terminalRef} 
            className="flex-1 w-full overflow-hidden rounded-b-lg border border-border/50 shadow-2xl shadow-primary/10 bg-black" 
          />
        </div>

        {/* Workstation Sidebar (Desktop Only) */}
       
      </div>

      <AnimatePresence>
        {showResume && (
          <ResumeViewer onClose={() => setShowResume(false)} />
        )}
      </AnimatePresence>

      <style jsx global>{`
        .xterm-viewport { overflow-y: auto !important; }
        @keyframes scan {
          from { transform: translateY(-30px); }
          to { transform: translateY(30px); }
        }
        .animate-scan {
          animation: scan 4s linear infinite;
        }
      `}</style>
    </div>
  );
}
