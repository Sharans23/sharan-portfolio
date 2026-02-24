"use client";

import { motion } from "framer-motion";
import { Download, FileText, X } from "lucide-react";

interface ResumeViewerProps {
  onClose: () => void;
}

export default function ResumeViewer({ onClose }: ResumeViewerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="absolute inset-0 z-40 flex items-center justify-center p-4 md:p-10 bg-black/80 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-4xl h-full max-h-[90vh] bg-secondary border border-primary/30 rounded-lg overflow-hidden flex flex-col shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-primary/20 bg-black/40">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            <span className="text-sm font-mono text-primary uppercase tracking-widest">resume.pdf</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="/resume.pdf"
              download
              className="flex items-center gap-2 px-3 py-1 text-xs font-mono bg-primary text-black rounded hover:bg-primary/80 transition-colors"
            >
              <Download className="w-3 h-3" />
              DOWNLOAD
            </a>
            <button
              onClick={onClose}
              className="p-1 hover:bg-red-500/20 text-red-500 rounded transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div className="flex-1 bg-zinc-900 p-8 flex flex-col items-center justify-center text-center space-y-6">
          <div className="w-24 h-24 rounded-full border-2 border-primary/50 flex items-center justify-center p-4">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
            >
               <FileText className="w-12 h-12 text-primary" />
            </motion.div>
          </div>
          
          <div className="space-y-2">
            <h3 className="text-xl font-mono text-primary">SHARAN SHETTY</h3>
            <p className="text-sm text-muted-foreground font-mono max-w-md">
              Software Engineer | ML Researcher | Distributed Systems Enthusiast
            </p>
          </div>

          <div className="w-full max-w-md bg-black/50 p-6 border border-primary/10 rounded-md font-mono text-xs text-left leading-relaxed">
            <pre className="text-primary/70">
{`   _____ _    _          _____          _   _ 
  / ____| |  | |   /\\   |  __ \\   /\\   | \\ | |
 | (___ | |__| |  /  \\  | |__) | /  \\  |  \\| |
  \\___ \\|  __  | / /\\ \\ |  _  / / /\\ \\ | . \` |
  ____) | |  | |/ ____ \\| | \\ \\/ ____ \\| |\\  |
 |_____/|_|  |_/_/    \\_\\_|  \\_/_/    \\_\\_| \\_|`}
            </pre>
            <div className="mt-4 space-y-2">
              <p>{">"} Location: Bangalore, IN</p>
              <p>{">"} Contact: sharan.shetty@example.com</p>
              <p>{">"} Experience: 3+ Years in Dev/ML</p>
            </div>
          </div>

          <p className="text-xs text-muted-foreground animate-pulse">
            [ PDF VIEWING SERVICE MOUNTED SUCCESSFULLY ]
          </p>
        </div>
      </div>
    </motion.div>
  );
}
