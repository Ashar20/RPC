# HL-Liquidator-Pro

A production-ready liquidation bot for HyperEVM testnet with self-healing capabilities, real-time monitoring, and comprehensive testing.

## 🚀 Features

- **Real-time Liquidation**: Monitors HyperLend positions for liquidation opportunities
- **Self-Healing**: Automatic RPC rotation, retry logic, and circuit breakers
- **Multi-Route Execution**: Native DEX + GlueX Router fallback
- **Live Monitoring**: Prometheus metrics + Grafana dashboards
- **E2E Testing**: Comprehensive test suite against testnet
- **Production Ready**: Health checks, logging, and observability

## 🏗️ Architecture

```
apps/
  liquidator/        # Main bot application
  dashboard/         # Next.js monitoring UI (coming soon)
packages/
  adapters/          # External service clients
  core/              # Types and utilities
  hlend/             # HyperLend contract interactions
infra/
  docker-compose.yml # Infrastructure stack
  grafana/           # Monitoring dashboards
```

## 🛠️ Quick Start

### 1. Prerequisites
- Node.js 18+
- pnpm 8+
- Docker & Docker Compose
- HyperEVM testnet access
- HyperLend testnet PoolAddressesProvider address

### 2. Setup
```bash
# Clone and install
git clone <repository>
cd hl-liquidator-pro
pnpm install

# Configure environment
cp env.example .env
# Edit .env with your testnet configuration

# Start infrastructure
cd infra
docker-compose up -d

# Start the bot
pnpm dev
```

### 3. Environment Variables
```bash
# Required
HYPEREVM_RPC_URL=https://rpc.hyperliquid-testnet.xyz/evm
POOL_ADDRESSES_PROVIDER=0x... # Get from HyperLend testnet
GLUEX_BASE=https://router.gluex.xyz
GLUEX_API_KEY=your_key

# Optional
BOT_PRIVATE_KEY=0x... # For executing liquidations
GOLDSKY_SUBGRAPH_URL=... # For borrower indexing
```

## 📊 Monitoring

- **Grafana**: http://localhost:3000 (admin/admin)
- **Prometheus**: http://localhost:9090
- **Metrics**: RPC latency, success rate, PnL tracking

## 🧪 Testing

```bash
# Run E2E tests against testnet
pnpm test:e2e

# Run unit tests
pnpm test

# Run with coverage
pnpm test --coverage
```

## 🔧 Development

```bash
# Build all packages
pnpm build

# Watch mode
pnpm dev

# Clean builds
pnpm clean
```

## 📚 Documentation

- [Runbook](RUNBOOK.md) - Operator guide
- [Project Spec](PROJECT.MDX) - Technical requirements
- [API Docs](docs/) - Coming soon

## 🚨 Safety Features

- **Minimum Profit**: $5 USD threshold
- **Slippage Protection**: 0.3% maximum
- **Health Factor**: 1.0 threshold
- **Circuit Breakers**: Automatic failure detection
- **Rate Limiting**: Respects API limits

## 🔄 Self-Healing

- **RPC Rotation**: Automatic endpoint switching
- **Exponential Backoff**: Jittered retry logic
- **Health Monitoring**: Continuous system checks
- **Graceful Degradation**: Never disable safety features

## 📈 Performance

- **Polling**: Configurable intervals (default: 1s)
- **Batch Processing**: Efficient opportunity scanning
- **Async Operations**: Non-blocking execution
- **Memory Management**: Efficient data structures

## 🌐 Network Support

- **HyperEVM Testnet**: ChainID 998
- **HyperLend Protocol**: Aave-v3 style lending
- **GlueX Router**: Cross-chain liquidity
- **Goldsky Indexing**: Real-time event streaming

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - see [LICENSE](LICENSE) for details

## 🆘 Support

- **Issues**: GitHub Issues
- **Documentation**: [HyperEVM Docs](https://docs.hyperliquid.xyz)
- **Community**: Discord/Telegram (links coming soon)

## ⚠️ Disclaimer

This software is for educational and testing purposes. Use at your own risk. Always test thoroughly on testnet before mainnet deployment.
