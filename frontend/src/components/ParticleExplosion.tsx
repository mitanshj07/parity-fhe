import { useEffect, useState } from "react";

type Props = {
  trigger: boolean;
  colors?: string[];
  count?: number;
};

type Particle = {
  id: number;
  x: number;
  y: number;
  color: string;
};

const DEFAULT_COLORS = ["#a855f7", "#ec4899", "#06b6d4", "#84cc16", "#f59e0b"];

export function ParticleExplosion({ trigger, colors = DEFAULT_COLORS, count = 16 }: Props) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (!trigger) return;

    const newParticles: Particle[] = Array.from({ length: count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const distance = 40 + Math.random() * 80;
      return {
        id: Date.now() + i,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        color: colors[i % colors.length]
      };
    });

    const startTimer = setTimeout(() => setParticles(newParticles), 0);
    const endTimer = setTimeout(() => setParticles([]), 900);
    return () => {
      clearTimeout(startTimer);
      clearTimeout(endTimer);
    };
  }, [trigger, colors, count]);

  if (particles.length === 0) return null;

  return (
    <div className="particleContainer">
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle"
          style={{
            left: "50%",
            top: "50%",
            background: p.color,
            boxShadow: `0 0 6px ${p.color}`,
            ["--px" as string]: `${p.x}px`,
            ["--py" as string]: `${p.y}px`
          }}
        />
      ))}
    </div>
  );
}
