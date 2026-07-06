import hre from "hardhat";
import fs from "node:fs";
import path from "node:path";

async function main() {
  const Parity = await hre.ethers.getContractFactory("Parity");
  const parity = await Parity.deploy();
  await parity.waitForDeployment();

  const address = await parity.getAddress();
  const network = hre.network.name;
  const chainId = Number((await hre.ethers.provider.getNetwork()).chainId);
  const deployment = {
    contract: "Parity",
    network,
    chainId,
    address,
    deployedAt: new Date().toISOString(),
    explorerUrl: explorerUrl(network, address)
  };

  const deploymentDir = path.resolve(__dirname, "..", "deployments");
  fs.mkdirSync(deploymentDir, { recursive: true });
  fs.writeFileSync(path.join(deploymentDir, `${network}.json`), `${JSON.stringify(deployment, null, 2)}\n`);

  console.log(JSON.stringify(deployment, null, 2));
}

function explorerUrl(network: string, address: string) {
  if (network === "arb-sepolia") return `https://sepolia.arbiscan.io/address/${address}`;
  if (network === "eth-sepolia") return `https://sepolia.etherscan.io/address/${address}`;
  if (network === "base-sepolia") return `https://sepolia.basescan.org/address/${address}`;
  return null;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
