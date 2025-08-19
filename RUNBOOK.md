# HL-Liquidator-Pro Runbook

## Prerequisites
- HyperEVM testnet access (ChainID 998)
- Testnet HYPE tokens (18 decimals)
- Test tokens for collateral/debt
- HyperLend testnet PoolAddressesProvider address

## Quick Start
1. Copy `env.example` to `.env`
2. Set required environment variables
3. `pnpm install`
4. `cd infra && docker-compose up -d`
5. `pnpm dev`

## Required Environment Variables
```bash
HYPEREVM_RPC_URL=https://rpc.hyperliquid-testnet.xyz/evm
HL_INFO_URL=https://api.hyperliquid-testnet.xyz/info
POOL_ADDRESSES_PROVIDER=0x... # Get from HyperLend testnet
GLUEX_BASE=https://router.gluex.xyz
GLUEX_API_KEY=your_key
BOT_PRIVATE_KEY=0x...
```

## Health Checks
The app runs startup health checks:
- RPC connectivity (latest block, gas price)
- Info API (spot meta retrieval)
- Pool address resolution
- GlueX router connectivity

All must pass or app exits.

## Safety Features
- Minimum profit: $5 USD
- Max slippage: 0.3%
- Health factor threshold: 1.0
- Automatic RPC rotation
- Exponential backoff retries

## Monitoring
- Grafana: http://localhost:3000 (admin/admin)
- Prometheus: http://localhost:9090
- Metrics: RPC latency, success rate, PnL

## Troubleshooting
- Check RPC endpoint health
- Verify PoolAddressesProvider address
- Test Info API connectivity
- Check GlueX API key validity

## Support
- HyperEVM docs: https://docs.hyperliquid.xyz
- HyperLend docs: https://docs.hyperlend.xyz
- Logs: Structured JSON with pino
