import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-ethers";
import "@nomicfoundation/hardhat-chai-matchers";
import "@cofhe/hardhat-plugin";
import "dotenv/config";

const privateKey = process.env.PRIVATE_KEY;
const rpcUrl = process.env.RPC_URL;

const accounts = privateKey ? [privateKey] : [];

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.28",
    settings: {
      evmVersion: "cancun",
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    hardhat: {
      chainId: 31337
    },
    "arb-sepolia": {
      url: rpcUrl || "https://sepolia-rollup.arbitrum.io/rpc",
      accounts
    },
    "eth-sepolia": {
      url: rpcUrl || "https://rpc.sepolia.org",
      accounts
    },
    "base-sepolia": {
      url: rpcUrl || "https://sepolia.base.org",
      accounts
    }
  }
};

export default config;
