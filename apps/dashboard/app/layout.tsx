import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { PrivyProvider } from '@privy-io/react-auth'
import { PrivyWagmiConnector } from '@privy-io/wagmi-connector'
import { PrivyProviderConfig } from '@privy-io/react-auth'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'HL-Liquidator-Pro Dashboard',
  description: 'Seesaw Contact Book for HyperEVM Liquidations',
}

const privyConfig: PrivyProviderConfig = {
  loginMethods: ['email', 'wallet'],
  appearance: {
    theme: 'light',
    accentColor: '#6366f1',
    showWalletLoginFirst: true,
  },
  embeddedWallets: {
    createOnLogin: true,
    noPromptOnSignature: false,
  },
  defaultChain: 998, // HyperEVM testnet
  supportedChains: [998],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <PrivyProvider
          appId={process.env.NEXT_PUBLIC_PRIVY_APP_ID!}
          config={privyConfig}
        >
          <PrivyWagmiConnector wagmiChainsConfig={{
            chains: [
              {
                id: 998,
                name: 'HyperEVM Testnet',
                network: 'hyperevm-testnet',
                nativeCurrency: {
                  name: 'HYPE',
                  symbol: 'HYPE',
                  decimals: 18,
                },
                rpcUrls: {
                  default: {
                    http: ['https://rpc.hyperliquid-testnet.xyz/evm'],
                  },
                  public: {
                    http: ['https://rpc.hyperliquid-testnet.xyz/evm'],
                  },
                },
                blockExplorers: {
                  default: {
                    name: 'HyperEVM Explorer',
                    url: 'https://explorer.hyperliquid-testnet.xyz',
                  },
                },
              },
            ],
          }}>
            {children}
          </PrivyWagmiConnector>
        </PrivyProvider>
      </body>
    </html>
  )
}
