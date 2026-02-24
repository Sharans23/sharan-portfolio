"use client";

import { useState } from "react";
import BootScreen from "@/components/BootScreen";
import Terminal from "@/components/Terminal";

export default function Home() {
  const [isBooted, setIsBooted] = useState(false);

  return (
    <div className="w-full h-screen">
      {!isBooted ? (
        <BootScreen onComplete={() => setIsBooted(true)} />
      ) : (
        <div className="w-full h-full flex flex-col animate-in fade-in duration-1000">
          <Terminal />
        </div>
      )}
    </div>
  );
}
