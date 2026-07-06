import { MonitorUp } from "lucide-react";
import { seededJudgeScenario } from "../app/copy";
import { GlowCard } from "./GlowCard";
import { AnimatedCounter } from "./AnimatedCounter";

export function ThreeWalletDemo() {
  return (
    <GlowCard>
      <section className="panel wide">
        <div className="sectionHeader">
          <div>
            <p className="eyebrow">NFT analytics script</p>
            <h2>Three-holder run</h2>
          </div>
          <MonitorUp size={20} />
        </div>
        <div className="walletGrid">
          {seededJudgeScenario.bids.map((bid, index) => (
            <div className="walletCard" key={bid}>
              <span>Holder {String.fromCharCode(65 + index)}</span>
              <strong>
                <AnimatedCounter value={Number(bid)} suffix=" pts" />
              </strong>
              <small>{seededJudgeScenario.expected[index]}</small>
            </div>
          ))}
        </div>
      </section>
    </GlowCard>
  );
}
