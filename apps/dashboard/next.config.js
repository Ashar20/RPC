/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: true,
  },
  env: {
    NEXT_PUBLIC_CHAIN_ID: '998',
    NEXT_PUBLIC_RPC_URL: 'https://rpc.hyperliquid-testnet.xyz/evm',
    NEXT_PUBLIC_INFO_URL: 'https://api.hyperliquid-testnet.xyz/info',
    NEXT_PUBLIC_EXPLORER_URL: 'https://explorer.hyperliquid-testnet.xyz',
  },
}

module.exports = nextConfig
