require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const GANACHE_PRIVATE_KEY =
  process.env.GANACHE_PRIVATE_KEY ||
  // User-provided Ganache account (do not use on real networks)
  "0x85af1230a9de2f155581ad083b292ab914f6bedd9cdd06ebdce0e59405dc0ae6";

const GANACHE_MNEMONIC =
  process.env.GANACHE_MNEMONIC ||
  "cat food analyst salt coral ten pause stumble script canvas roof neither";

module.exports = {
  solidity: {
    version: "0.8.19",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      },
      viaIR: true
    }
  },
  networks: {
    // Ganache configuration - uses mnemonic to match Ganache's default accounts
    ganache: {
      url: "http://127.0.0.1:7545",
      // Prefer explicit private key for consistent deployer address.
      // Fallback to mnemonic if you want Ganache-deterministic accounts.
      accounts: GANACHE_PRIVATE_KEY
        ? [GANACHE_PRIVATE_KEY]
        : {
            mnemonic: GANACHE_MNEMONIC,
            path: "m/44'/60'/0'/0",
            initialIndex: 0,
            count: 20
          },
      chainId: 1337
    },
    // Hardhat local network
    hardhat: {
      chainId: 1337
    },
    // Localhost (Hardhat node - different from Ganache)
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 1337
    }
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts"
  }
};