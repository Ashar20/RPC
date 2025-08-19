/**
 * Core constants for HL-Liquidator-Pro
 * HYPE has 18 decimals on testnet
 */

export const COREWRITER = '0x3333333333333333333333333333333333333333' as const;

export const CHAIN_ID = 998; // HyperEVM testnet

export const HYPE_DECIMALS = 18;

export const LIQUIDATION_CLOSE_FACTOR = '0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff'; // type(uint256).max

export const HEALTH_FACTOR_THRESHOLD = 1.0;

export const DEFAULT_GAS_LIMIT = 500000;

export const DEFAULT_GAS_PRICE = '20000000000'; // 20 gwei

export const POLL_INTERVAL_MS = 1000;

export const MAX_RETRIES = 3;

export const MIN_PROFIT_USD = 5;

export const MAX_SLIPPAGE_BPS = 30;
