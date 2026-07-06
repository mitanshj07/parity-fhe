import { CryptoMatrix } from "./CryptoMatrix";
import { FloatingHexagons } from "./FloatingHexagons";

export function AnimatedBackground() {
  return (
    <div className="animBg" aria-hidden="true">
      <div className="animBg__mesh" />
      <div className="animBg__gridFloor" />
      <div className="animBg__orb animBg__orb--1" />
      <div className="animBg__orb animBg__orb--2" />
      <div className="animBg__orb animBg__orb--3" />
      <div className="animBg__orb animBg__orb--4" />
      <CryptoMatrix />
      <FloatingHexagons />
      <div className="animBg__noise" />
      <div className="animBg__vignette" />
    </div>
  );
}
