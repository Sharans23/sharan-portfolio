"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const BOOT_LOGS = [
  { text: "[ OK ] Loading Kernel v2.0", delay: 100 },
  { text: "[ OK ] Initializing modules", delay: 400 },
  { text: "[ OK ] Mounting portfolio filesystem", delay: 700 },
  { text: "[ OK ] Checking system integrity", delay: 900 },
  { text: "[ OK ] Network interface online", delay: 1100 },
  { text: "[ OK ] Starting sharan-shell", delay: 1400 },
];

interface BootScreenProps {
  onComplete: () => void;
}

export default function BootScreen({ onComplete }: BootScreenProps) {
  const [visibleLogs, setVisibleLogs] = useState<number>(0);

  useEffect(() => {
    if (visibleLogs < BOOT_LOGS.length) {
      const timer = setTimeout(() => {
        setVisibleLogs((prev) => prev + 1);
      }, BOOT_LOGS[visibleLogs].delay);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        onComplete();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [visibleLogs, onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background font-mono p-4">
      <div className="w-full max-w-2xl">
        <AnimatePresence>
          {BOOT_LOGS.slice(0, visibleLogs).map((log, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="mb-1 text-primary text-sm sm:text-base md:text-lg"
            >
              <span className="mr-2 text-primary brightness-150 text-flicker">
                {log.text.substring(0, 6)}
              </span>
              {log.text.substring(6)}
            </motion.div>
          ))}
        </AnimatePresence>
        
        {visibleLogs === BOOT_LOGS.length && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ repeat: Infinity, duration: 0.8 }}
            className="w-2 h-5 bg-primary mt-2"
          />
        )}
      </div>
    </div>
  );
}
