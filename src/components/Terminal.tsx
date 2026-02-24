"use client";

import { useEffect, useRef, useState } from "react";
import { Terminal as XTerm } from "xterm";
import { FitAddon } from "xterm-addon-fit";
import "xterm/css/xterm.css";
import { handleCommand } from "@/lib/commandHandler";
import confetti from "canvas-confetti";
import StatusBar from "./StatusBar";
import ResumeViewer from "./ResumeViewer";
import { AnimatePresence } from "framer-motion";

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
  
  const [isGameActive, setIsGameActive] = useState(false);
  const gameRef = useRef<{ active: boolean; sentence: string; startTime: number; currentInput: string }>({
    active: false,
    sentence: "",
    startTime: 0,
    currentInput: ""
  });
  
  const history = useRef<string[]>([]);
  const historyIndex = useRef(-1);

  const setPath = (path: string) => {
    pathRef.current = path;
    _setCurrentPath(path);
  };

  const getPrompt = (path: string) => `\x1b[32msharan@portfolio\x1b[0m:\x1b[34m${path}\x1b[0m$ `;

  useEffect(() => {
    if (!terminalRef.current) return;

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
    term.loadAddon(fitAddon);
    term.open(terminalRef.current);
    fitAddon.fit();

    term.writeln("\x1b[32mWelcome to Sharan's Kernel Shell v2.2\x1b[0m");
    term.writeln("Type \x1b[33m'help'\x1b[0m to see available commands.\n");
    term.write(getPrompt(pathRef.current));

    let currentInput = "";

    term.onData((data) => {
      const code = data.charCodeAt(0);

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
          setIsGameActive(false);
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
              setIsGameActive(true);
              currentInput = "";
              return;
            }
          } else if (response.type === "info") {
            term.writeln(`\x1b[33m${response.output}\x1b[0m`);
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
        {!isGameActive && (
          <div className="hidden lg:flex w-72 flex-col gap-4">
            <div className="flex-1 bg-secondary/20 border border-border/30 rounded-lg p-4 font-mono text-[10px] space-y-4">
              <div className="text-primary/70 uppercase tracking-widest border-b border-primary/20 pb-2">System Log</div>
              <div className="space-y-1">
                <p className="text-green-500/50">[OK] Kernel initialized</p>
                <p className="text-green-500/50">[OK] File system mounted</p>
                <p className="text-primary/40 [animation-delay:2s] animate-pulse">Waiting for user input...</p>
              </div>
              
              <div className="mt-8 text-primary/70 uppercase tracking-widest border-b border-primary/20 pb-2">Environment</div>
              <div className="grid grid-cols-2 gap-2 text-[8px] text-muted-foreground">
                <span>USER</span><span>sharan</span>
                <span>SHELL</span><span>zsh</span>
                <span>TERM</span><span>xterm-256color</span>
                <span>UPTIME</span><span>1h 24m</span>
              </div>
            </div>
          </div>
        )}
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
