"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const BootScreen = dynamic(() => import("@/components/BootScreen"), {
  ssr: false,
});

const Terminal = dynamic(() => import("@/components/Terminal"), {
  ssr: false,
});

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
