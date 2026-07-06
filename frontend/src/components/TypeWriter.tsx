import { useEffect, useState, useRef } from "react";

type Props = {
  words: string[];
  className?: string;
};

export function TypeWriter({ words, className }: Props) {
  const [state, setState] = useState({ wordIndex: 0, charIndex: 0, deleting: false });
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (words.length === 0) return undefined;

    const word = words[state.wordIndex] ?? "";
    const atEnd = !state.deleting && state.charIndex >= word.length;
    const atStart = state.deleting && state.charIndex <= 0;
    const speed = atEnd ? 2000 : atStart ? 250 : state.deleting ? 40 : 80 + Math.random() * 40;

    timeoutRef.current = setTimeout(() => {
      setState((current) => {
        const currentWordText = words[current.wordIndex] ?? "";
        if (!current.deleting && current.charIndex >= currentWordText.length) {
          return { ...current, deleting: true };
        }
        if (current.deleting && current.charIndex <= 0) {
          return { wordIndex: (current.wordIndex + 1) % words.length, charIndex: 0, deleting: false };
        }

        const nextChar = current.charIndex + (current.deleting ? -1 : 1);
        return {
          ...current,
          charIndex: Math.max(0, Math.min(currentWordText.length, nextChar))
        };
      });
    }, speed);

    return () => clearTimeout(timeoutRef.current);
  }, [state, words]);

  const text = (words[state.wordIndex] ?? "").slice(0, state.charIndex);

  return (
    <span className={`typewriter ${className ?? ""}`}>
      {text}
      <span className="typewriter__cursor" />
    </span>
  );
}
