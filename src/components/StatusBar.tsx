"use client";

import { useEffect, useState } from "react";

export default function StatusBar() {
  const [metrics, setMetrics] = useState<{ cpu: number; mem: string; net: string }>({
    cpu: 0,
    mem: "0.0",
    net: "Connected"
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics({
        cpu: Math.floor(Math.random() * 20) + 10,
        mem: (Math.random() * 0.5 + 2.0).toFixed(1),
        net: "Connected"
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex gap-4 text-[10px] md:text-xs text-primary/70 font-mono tracking-tighter">
      <div className="flex gap-1">
        <span>CPU:</span>
        <span className="text-primary">{metrics.cpu}%</span>
      </div>
      <div className="flex gap-1">
        <span>MEM:</span>
        <span className="text-primary">{metrics.mem}GB</span>
      </div>
      <div className="flex gap-1">
        <span>NET:</span>
        <span className="text-primary">{metrics.net}</span>
      </div>
    </div>
  );
}
