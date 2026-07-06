import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const checks = [];

function check(name, ok, detail) {
  checks.push({ name, ok, detail });
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
}

function exists(file) {
  return fs.existsSync(path.join(root, file));
}

const rootPackage = readJson("package.json");
const contractsPackage = readJson("contracts/package.json");
const frontendPackage = readJson("frontend/package.json");

check(
  "workspace package",
  rootPackage.workspaces?.includes("contracts") &&
    rootPackage.workspaces?.includes("backend") &&
    rootPackage.workspaces?.includes("frontend"),
  "Root npm workspaces include contracts/backend/frontend."
);
check("contracts package", contractsPackage.dependencies?.["@fhenixprotocol/cofhe-contracts"] === "0.1.4", "Pinned to live-checked @fhenixprotocol/cofhe-contracts@0.1.4.");
check("sdk package", frontendPackage.dependencies?.["@cofhe/sdk"] === "0.6.0", "Frontend pinned to live-checked @cofhe/sdk@0.6.0.");

check("contract artifact", exists("contracts/artifacts/contracts/Parity.sol/Parity.json"), "Run `npm run compile:contracts` if missing.");
check("generated ABI", exists("frontend/src/lib/generated/parityAbi.ts"), "Run `npm run export:frontend` if missing.");
check("generated deployment", exists("frontend/src/lib/generated/deployment.ts"), "Run `npm run export:frontend` after deployment.");

if (exists("frontend/src/lib/generated/parityAbi.ts")) {
  const generatedAbi = fs.readFileSync(path.join(root, "frontend/src/lib/generated/parityAbi.ts"), "utf8");
  check("encrypted handle ABI", generatedAbi.includes('"name": "getMyPercentileHandle"') && generatedAbi.includes('"type": "bytes32"'), "Encrypted euint8 handles must be bytes32 in the frontend ABI.");
  check("encrypted input ABI", generatedAbi.includes('"internalType": "struct InEuint64"'), "submitEncryptedBid must accept InEuint64 tuple.");
}

if (exists("contracts/contracts/Parity.sol")) {
  const source = fs.readFileSync(path.join(root, "contracts/contracts/Parity.sol"), "utf8");
  check("no allowPublic", !source.includes("allowPublic"), "Parity must not call FHE.allowPublic on private values.");
  check("encrypted compare", source.includes("FHE.gte") && source.includes("FHE.select"), "Ranking must use encrypted comparisons and encrypted selection.");
}

const generatedDeployment = exists("frontend/src/lib/generated/deployment.ts")
  ? fs.readFileSync(path.join(root, "frontend/src/lib/generated/deployment.ts"), "utf8")
  : "";
const deployedAddress = generatedDeployment.match(/"address": "(0x[a-fA-F0-9]{40})"/)?.[1] ?? process.env.VITE_CONTRACT_ADDRESS;
check(
  "public deployment address",
  Boolean(deployedAddress),
  deployedAddress
    ? `Using deployed contract ${deployedAddress}.`
    : "Pending until a testnet deploy writes deployment metadata or VITE_CONTRACT_ADDRESS is set."
);

const failed = checks.filter((item) => !item.ok);
for (const item of checks) {
  const marker = item.ok ? "PASS" : "WARN";
  console.log(`${marker} ${item.name}: ${item.detail}`);
}

if (failed.some((item) => item.name !== "public deployment address")) {
  process.exitCode = 1;
}
