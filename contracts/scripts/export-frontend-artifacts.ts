import fs from "node:fs";
import path from "node:path";
import hre from "hardhat";

type DeploymentFile = {
  contract: "Parity";
  address: string | null;
  network: string;
  chainId: number | null;
  deployedAt: string | null;
  explorerUrl: string | null;
};

function ts(value: unknown) {
  return JSON.stringify(value, null, 2);
}

async function main() {
  const root = path.resolve(__dirname, "..", "..");
  const artifactPath = path.join(root, "contracts", "artifacts", "contracts", "Parity.sol", "Parity.json");
  const generatedDir = path.join(root, "frontend", "src", "lib", "generated");
  const deploymentPath = path.join(root, "contracts", "deployments", `${hre.network.name}.json`);

  if (!fs.existsSync(artifactPath)) {
    throw new Error("Parity artifact not found. Run `npm run compile -w contracts` first.");
  }

  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8")) as { abi: unknown };
  const deployment = fs.existsSync(deploymentPath)
    ? (JSON.parse(fs.readFileSync(deploymentPath, "utf8")) as DeploymentFile)
    : ({
        contract: "Parity",
        address: null,
        network: hre.network.name,
        chainId: Number(hre.network.config.chainId ?? hre.network.provider) || null,
        deployedAt: null,
        explorerUrl: null
      } satisfies DeploymentFile);

  fs.mkdirSync(generatedDir, { recursive: true });
  fs.writeFileSync(
    path.join(generatedDir, "parityAbi.ts"),
    `import type { Abi } from "viem";\n\nexport const PARITY_ABI = ${ts(artifact.abi)} as const satisfies Abi;\n`
  );
  fs.writeFileSync(
    path.join(generatedDir, "deployment.ts"),
    `import type { Address } from "viem";\n\nexport type ParityDeployment = {\n  contract: "Parity";\n  address: Address | null;\n  network: string;\n  chainId: number | null;\n  deployedAt: string | null;\n  explorerUrl: string | null;\n};\n\nexport const PARITY_DEPLOYMENT: ParityDeployment = ${ts(deployment)};\n`
  );

  console.log(`Exported Parity ABI and ${deployment.network} deployment metadata to frontend/src/lib/generated.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
