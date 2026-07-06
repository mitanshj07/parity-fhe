import { useEffect, useRef, useState } from "react";

type Props = {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "span" | "p";
};

const GLITCH_CHARS = "!@#$%^&*()_+-=[]{}|;':\",./<>?0123456789ABCDEFabcdef";

export function GlitchText({ text, className, as: Tag = "h1" }: Props) {
  const [display, setDisplay] = useState(text);
  const [isGlitching, setIsGlitching] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  useEffect(() => {
    const glitch = () => {
      if (isGlitching) return;
      setIsGlitching(true);

      let ticks = 0;
      const maxTicks = 6;

      intervalRef.current = setInterval(() => {
        ticks++;
        if (ticks >= maxTicks) {
          clearInterval(intervalRef.current);
          setDisplay(text);
          setIsGlitching(false);
          return;
        }

        const arr = text.split("");
        const glitchCount = Math.max(1, Math.floor(arr.length * 0.15 * (1 - ticks / maxTicks)));
        for (let i = 0; i < glitchCount; i++) {
          const idx = Math.floor(Math.random() * arr.length);
          arr[idx] = GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
        }
        setDisplay(arr.join(""));
      }, 60);
    };

    const schedule = () => {
      const delay = 4000 + Math.random() * 8000;
      return setTimeout(glitch, delay);
    };

    let timeout = schedule();

    // Also re-schedule after each glitch
    const check = setInterval(() => {
      if (!isGlitching) {
        clearTimeout(timeout);
        timeout = schedule();
      }
    }, 5000);

    return () => {
      clearTimeout(timeout);
      clearInterval(check);
      clearInterval(intervalRef.current);
    };
  }, [text, isGlitching]);

  return (
    <Tag className={`${className ?? ""} ${isGlitching ? "glitchActive" : ""}`} data-text={text}>
      {display}
    </Tag>
  );
}
