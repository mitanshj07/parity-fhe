import { useEffect, useRef } from "react";

const CHARS = "0123456789abcdef";
const COLUMNS = 35;

type Drop = {
  x: number;
  chars: string[];
  speed: number;
  opacity: number;
  y: number;
};

function randomHex(len: number) {
  let s = "";
  for (let i = 0; i < len; i++) s += CHARS[Math.floor(Math.random() * CHARS.length)];
  return s;
}

export function CryptoMatrix() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const drops: Drop[] = Array.from({ length: COLUMNS }, (_, i) => ({
      x: (i / COLUMNS) * 100 + Math.random() * (100 / COLUMNS),
      chars: randomHex(12).split(""),
      speed: 0.3 + Math.random() * 0.7,
      opacity: 0.04 + Math.random() * 0.08,
      y: Math.random() * -100,
    }));

    const columns = drops.map((drop) => {
      const col = document.createElement("div");
      col.className = "matrixCol";
      col.style.left = `${drop.x}%`;
      col.style.animationDuration = `${8 + Math.random() * 12}s`;
      col.style.animationDelay = `${Math.random() * -20}s`;
      col.style.opacity = String(drop.opacity);
      col.textContent = drop.chars.join("\n");
      el.appendChild(col);
      return col;
    });

    // Randomize chars periodically
    const interval = setInterval(() => {
      columns.forEach((col, i) => {
        drops[i].chars[Math.floor(Math.random() * drops[i].chars.length)] =
          CHARS[Math.floor(Math.random() * CHARS.length)];
        col.textContent = drops[i].chars.join("\n");
      });
    }, 200);

    return () => {
      clearInterval(interval);
      columns.forEach((c) => c.remove());
    };
  }, []);

  return <div ref={containerRef} className="cryptoMatrix" aria-hidden="true" />;
}
