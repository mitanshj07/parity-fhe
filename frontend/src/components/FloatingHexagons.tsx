import { useEffect, useRef } from "react";

const HEX_CHARS = "0123456789abcdef";

function randomHex(len: number) {
  let s = "0x";
  for (let i = 0; i < len; i++) s += HEX_CHARS[Math.floor(Math.random() * 16)];
  return s;
}

export function FloatingHexagons() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const hexes: HTMLDivElement[] = [];
    const count = 12;

    for (let i = 0; i < count; i++) {
      const hex = document.createElement("div");
      hex.className = "floatingHex";
      hex.textContent = randomHex(6);

      const size = 30 + Math.random() * 50;
      hex.style.cssText = `
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        font-size: ${size * 0.16}px;
        animation-duration: ${15 + Math.random() * 25}s;
        animation-delay: ${Math.random() * -30}s;
        --float-x: ${-30 + Math.random() * 60}px;
        --float-y: ${-40 + Math.random() * 80}px;
      `;
      el.appendChild(hex);
      hexes.push(hex);
    }

    // Mutate text
    const interval = setInterval(() => {
      const target = hexes[Math.floor(Math.random() * hexes.length)];
      if (target) target.textContent = randomHex(6);
    }, 800);

    return () => {
      clearInterval(interval);
      hexes.forEach((h) => h.remove());
    };
  }, []);

  return <div ref={ref} className="floatingHexContainer" aria-hidden="true" />;
}
