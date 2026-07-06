import { Shield } from "lucide-react";
import { GlowCard } from "./GlowCard";

const rows = [
  ["Holder A", "No", "No", "Yes", "Own and others' ciphertext handles"],
  ["Holder B", "No", "No", "Yes", "Own and others' ciphertext handles"],
  ["Holder C", "No", "No", "Yes", "Own and others' ciphertext handles"],
  ["Parity operator", "No", "No", "No", "Metadata and ciphertext only"],
  ["Collection analyst", "No", "No", "No", "Optional public metadata only"],
  ["Public chain observer", "No", "No", "No", "Events, addresses, ciphertext only"]
];

export function PrivacyProofPanel() {
  return (
    <GlowCard>
      <section className="panel wide">
        <div className="sectionHeader">
          <div>
            <p className="eyebrow">Privacy proof</p>
            <h2>Who sees what</h2>
          </div>
          <Shield size={20} />
        </div>
        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                <th>Actor</th>
                <th>Raw valuations</th>
                <th>All percentiles</th>
                <th>Own percentile</th>
                <th>Public view</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell) => (
                    <td key={cell}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </GlowCard>
  );
}
