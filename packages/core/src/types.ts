import { Address, Hex } from 'viem';

export interface UserAccountData {
  totalCollateralBase: bigint;
  totalDebtBase: bigint;
  availableBorrowsBase: bigint;
  currentLiquidationThreshold: bigint;
  ltv: bigint;
  healthFactor: bigint;
}

export interface LiquidationOpportunity {
  user: Address;
  collateralAsset: Address;
  debtAsset: Address;
  debtToCover: bigint;
  healthFactor: bigint;
  expectedProfit: number;
  gasEstimate: bigint;
  gasCostUSD: number;
}

export interface LiquidationResult {
  success: boolean;
  txHash?: Hex;
  gasUsed?: bigint;
  profit?: number;
  error?: string;
  revertReason?: string;
}

export interface SwapQuote {
  to: Address;
  data: Hex;
  value: bigint;
  amountOut: bigint;
  deadline: bigint;
  route: 'dex' | 'gluex';
  slippage: number;
}

export interface BorrowerData {
  user: Address;
  totalDebtWei: bigint;
  lastUpdated: number;
}

export interface HealthCheckResult {
  rpc: boolean;
  info: boolean;
  pool: boolean;
  gluex: boolean;
  errors: string[];
}

export interface Metrics {
  rpcLatencyMs: number;
  infoLatencyMs: number;
  routeChoice: 'dex' | 'gluex';
  execSuccessTotal: number;
  execFailReason: string;
  pnlUsd: number;
}
