/**
 * EVM new-pair detection bot — EDUCATIONAL TEMPLATE.
 *
 * Listens for PairCreated events from configured DEX factory contracts via
 * WebSocket, fetches token metadata (name/symbol/decimals), and prints a
 * concise summary of each launch in real time.
 *
 * NOT a trading bot. There is no buy/sell logic — by design. Use this as a
 * starting point to study how real-time on-chain detection works.
 *
 * Run:
 *   CHAIN=base node src/index.js
 *   CHAIN=bsc  node src/index.js
 *   CHAIN=eth  node src/index.js
 *
 * Env:
 *   SWIFTNODES_API_KEY  Your SwiftNodes API key (free at https://swiftnodes.io)
 *   CHAIN               Chain slug: eth | base | bsc | arbitrum | polygon
 */
import {
  createPublicClient,
  webSocket,
  parseAbiItem,
  formatUnits,
  getAddress,
} from "viem";
import { getChain } from "./chains.js";

const PAIR_CREATED = parseAbiItem(
  "event PairCreated(address indexed token0, address indexed token1, address pair, uint256)"
);

const ERC20_ABI = [
  parseAbiItem("function name() view returns (string)"),
  parseAbiItem("function symbol() view returns (string)"),
  parseAbiItem("function decimals() view returns (uint8)"),
  parseAbiItem("function totalSupply() view returns (uint256)"),
];

async function fetchTokenMeta(client, address) {
  try {
    const [name, symbol, decimals, totalSupply] = await Promise.all([
      client.readContract({ address, abi: ERC20_ABI, functionName: "name" }).catch(() => null),
      client.readContract({ address, abi: ERC20_ABI, functionName: "symbol" }).catch(() => null),
      client.readContract({ address, abi: ERC20_ABI, functionName: "decimals" }).catch(() => null),
      client.readContract({ address, abi: ERC20_ABI, functionName: "totalSupply" }).catch(() => null),
    ]);
    return { name, symbol, decimals, totalSupply };
  } catch {
    return { name: null, symbol: null, decimals: null, totalSupply: null };
  }
}

function identifyQuote(addr, quoteTokens) {
  const normalized = getAddress(addr);
  for (const [sym, qAddr] of Object.entries(quoteTokens)) {
    if (getAddress(qAddr) === normalized) return sym;
  }
  return null;
}

async function main() {
  const chain = getChain();
  const client = createPublicClient({ transport: webSocket(chain.wsUrl) });

  console.log(`Sniper-bot template (educational)`);
  console.log(`  Chain:     ${chain.name} (${chain.slug})`);
  console.log(`  WebSocket: ${chain.wsUrl.replace(/key=[^&]+/, "key=***")}`);
  console.log(`  Factories: ${chain.factories.map(f => f.name).join(", ")}`);
  console.log();
  console.log(`Waiting for new pairs... Ctrl-C to stop.`);
  console.log();

  for (const factory of chain.factories) {
    client.watchEvent({
      address: factory.address,
      event: PAIR_CREATED,
      onLogs: async (logs) => {
        for (const log of logs) {
          const { token0, token1, pair } = log.args;
          const q0 = identifyQuote(token0, chain.quoteTokens);
          const q1 = identifyQuote(token1, chain.quoteTokens);
          // Identify the "new" token: the one that's NOT a known quote token.
          const newToken = q0 ? token1 : q1 ? token0 : token0;
          const quoteToken = q0 ? token0 : q1 ? token1 : null;
          const quoteSymbol = q0 ?? q1 ?? "unknown";

          const meta = await fetchTokenMeta(client, newToken);
          const totalSupply =
            meta.totalSupply && meta.decimals != null
              ? Number(formatUnits(meta.totalSupply, meta.decimals)).toLocaleString()
              : "?";

          const ts = new Date().toISOString();
          console.log(`[${ts}] ${factory.name}`);
          console.log(`  New token: ${meta.symbol ?? "?"} (${meta.name ?? "unknown"})`);
          console.log(`  Address:   ${chain.explorerAddr}${newToken}`);
          console.log(`  Paired w:  ${quoteSymbol} ${quoteToken ? `(${quoteToken})` : ""}`);
          console.log(`  Supply:    ${totalSupply} ${meta.symbol ?? ""}`);
          console.log(`  Pair:      ${chain.explorerAddr}${pair}`);
          console.log(`  Tx:        ${chain.explorerTx}${log.transactionHash}`);
          console.log();
        }
      },
    });
    console.log(`  watching ${factory.name} factory at ${factory.address}`);
  }
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
