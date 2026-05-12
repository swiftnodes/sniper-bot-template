/**
 * Per-chain configuration: WebSocket RPC, the DEX factory contracts to watch,
 * native token symbol, and explorer URL prefix.
 *
 * Add new chains here as needed. Each factory entry can be any contract that
 * emits PairCreated(address indexed token0, address indexed token1, address pair, uint).
 */
import "dotenv/config";

const KEY = process.env.SWIFTNODES_API_KEY || "YOUR_KEY";
const ws = (slug) => `wss://rpc.swiftnodes.io/ws/${slug}?key=${KEY}`;

export const CHAINS = {
  eth: {
    name: "Ethereum",
    wsUrl: ws("eth"),
    nativeSymbol: "ETH",
    explorerTx: "https://etherscan.io/tx/",
    explorerAddr: "https://etherscan.io/address/",
    factories: [
      { name: "UniswapV2", address: "0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f" },
      { name: "SushiswapV2", address: "0xC0AEe478e3658e2610c5F7A4A2E1777cE9e4f2Ac" },
    ],
    quoteTokens: {
      WETH: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
      USDC: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      USDT: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    },
  },
  base: {
    name: "Base",
    wsUrl: ws("base"),
    nativeSymbol: "ETH",
    explorerTx: "https://basescan.org/tx/",
    explorerAddr: "https://basescan.org/address/",
    factories: [
      { name: "UniswapV2", address: "0x8909Dc15e40173Ff4699343b6eB8132c65e18eC6" },
      { name: "BaseSwap", address: "0xFDa619b6d20975be80A10332cD39b9a4b0FAa8BB" },
      { name: "Aerodrome", address: "0x420DD381b31aEf6683db6B902084cB0FFECe40Da" },
    ],
    quoteTokens: {
      WETH: "0x4200000000000000000000000000000000000006",
      USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    },
  },
  bsc: {
    name: "BNB Smart Chain",
    wsUrl: ws("bsc"),
    nativeSymbol: "BNB",
    explorerTx: "https://bscscan.com/tx/",
    explorerAddr: "https://bscscan.com/address/",
    factories: [
      { name: "PancakeV2", address: "0xcA143Ce32Fe78f1f7019d7d551a6402fC5350c73" },
      { name: "BiswapV2", address: "0x858E3312ed3A876947EA49d572A7C42DE08af7EE" },
    ],
    quoteTokens: {
      WBNB: "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c",
      BUSD: "0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56",
      USDT: "0x55d398326f99059fF775485246999027B3197955",
    },
  },
  arbitrum: {
    name: "Arbitrum One",
    wsUrl: ws("arbitrum"),
    nativeSymbol: "ETH",
    explorerTx: "https://arbiscan.io/tx/",
    explorerAddr: "https://arbiscan.io/address/",
    factories: [
      { name: "Camelot", address: "0x6EcCab422D763aC031210895C81787E87B43A652" },
      { name: "SushiswapV2", address: "0xc35DADB65012eC5796536bD9864eD8773aBc74C4" },
    ],
    quoteTokens: {
      WETH: "0x82aF49447D8a07e3bd95BD0d56f35241523fBab1",
      USDC: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
    },
  },
  polygon: {
    name: "Polygon",
    wsUrl: ws("polygon"),
    nativeSymbol: "POL",
    explorerTx: "https://polygonscan.com/tx/",
    explorerAddr: "https://polygonscan.com/address/",
    factories: [
      { name: "QuickSwap", address: "0x5757371414417b8C6CAad45bAeF941aBc7d3Ab32" },
      { name: "SushiswapV2", address: "0xc35DADB65012eC5796536bD9864eD8773aBc74C4" },
    ],
    quoteTokens: {
      WMATIC: "0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270",
      USDC: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
    },
  },
};

export function getChain() {
  const slug = (process.env.CHAIN || "base").toLowerCase();
  const chain = CHAINS[slug];
  if (!chain) {
    const supported = Object.keys(CHAINS).join(", ");
    throw new Error(`Unknown chain "${slug}". Supported: ${supported}`);
  }
  return { ...chain, slug };
}
