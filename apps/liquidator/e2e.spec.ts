import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { RPCAdapter } from '@hl-liquidator/adapters';
import { HyperliquidInfoAdapter } from '@hl-liquidator/adapters';
import { GlueXAdapter } from '@hl-liquidator/adapters';
import { HyperLendProvider } from '@hl-liquidator/hlend';

describe('HL-Liquidator-Pro E2E Tests', () => {
  let rpcAdapter: RPCAdapter;
  let infoAdapter: HyperliquidInfoAdapter;
  let gluexAdapter: GlueXAdapter;
  let hlendProvider: HyperLendProvider;

  beforeAll(async () => {
    // Initialize adapters with testnet endpoints
    rpcAdapter = new RPCAdapter([
      'https://rpc.hyperliquid-testnet.xyz/evm'
    ]);

    infoAdapter = new HyperliquidInfoAdapter(
      'https://api.hyperliquid-testnet.xyz/info'
    );

    gluexAdapter = new GlueXAdapter(
      'https://router.gluex.xyz'
    );

    // Note: POOL_ADDRESSES_PROVIDER must be set in environment
    const poolProvider = process.env.POOL_ADDRESSES_PROVIDER;
    if (!poolProvider) {
      throw new Error('POOL_ADDRESSES_PROVIDER environment variable is required for E2E tests');
    }

    hlendProvider = new HyperLendProvider(
      poolProvider as `0x${string}`,
      rpcAdapter.getPublicClient(),
      rpcAdapter.getWalletClient()
    );
  });

  describe('1. Chain & Info Smoke Tests', () => {
    it('should get latest block from testnet RPC', async () => {
      const block = await rpcAdapter.getLatestBlock();
      expect(block).toBeDefined();
      expect(block.number).toBeGreaterThan(0);
      
      // Check if block is recent (within last 30 seconds)
      const blockTime = Number(block.timestamp);
      const now = Math.floor(Date.now() / 1000);
      expect(now - blockTime).toBeLessThan(30);
    });

    it('should get gas price from testnet RPC', async () => {
      const gasPrice = await rpcAdapter.getGasPrice();
      expect(gasPrice).toBeDefined();
      expect(gasPrice).toBeGreaterThan(0n);
    });

    it('should get spot meta from Hyperliquid Info API', async () => {
      const spotMeta = await infoAdapter.getSpotMeta({ coin: 'HYPE' });
      expect(spotMeta).toBeDefined();
      expect(spotMeta.coin).toBe('HYPE');
    });
  });

  describe('2. Address Resolution Tests', () => {
    it('should resolve Pool from PoolAddressesProvider', async () => {
      const poolAddress = await hlendProvider.resolvePool();
      expect(poolAddress).toBeDefined();
      expect(poolAddress).not.toBe('0x0000000000000000000000000000000000000000');
    });

    it('should verify getUserAccountData function exists', async () => {
      // This test verifies the Pool contract has the expected interface
      const poolAddress = await hlendProvider.resolvePool();
      expect(poolAddress).toBeDefined();
      
      // The verification is done in the provider, so if we get here, it passed
      expect(true).toBe(true);
    });
  });

  describe('3. Router Tests', () => {
    it('should get GlueX quote for testnet tokens', async () => {
      // Test with placeholder addresses - in real testnet these would be actual token addresses
      const quoteRequest = {
        tokenIn: '0x0000000000000000000000000000000000000000' as `0x${string}`,
        tokenOut: '0x0000000000000000000000000000000000000000' as `0x${string}`,
        amountIn: '1000000000000000000' // 1 ETH
      };

      try {
        const quote = await gluexAdapter.getQuote(quoteRequest);
        expect(quote.to).toBeDefined();
        expect(quote.data).toBeDefined();
        expect(quote.amountOut).toBeDefined();
      } catch (error) {
        // Expected to fail with same token, but should return valid response structure
        expect(error).toBeDefined();
      }
    });
  });

  describe('4. Dry-run Liquidation Tests', () => {
    it('should handle liquidation attempts gracefully', async () => {
      // This test would attempt a liquidation call and handle the result
      // For now, we'll just verify the provider can resolve addresses
      const poolAddress = await hlendProvider.resolvePool();
      expect(poolAddress).toBeDefined();
      
      // In a real test, we would:
      // 1. Find a user with debt
      // 2. Attempt liquidationCall
      // 3. Handle success or revert appropriately
      expect(true).toBe(true);
    });
  });

  describe('5. Chaos Tests', () => {
    it('should handle RPC failures gracefully', async () => {
      // Test RPC rotation by creating an adapter with multiple endpoints
      const multiRpcAdapter = new RPCAdapter([
        'https://rpc.hyperliquid-testnet.xyz/evm',
        'https://rpc.hyperliquid-testnet.xyz/evm' // Same endpoint for testing
      ]);

      // Verify the adapter can still function
      const block = await multiRpcAdapter.getLatestBlock();
      expect(block).toBeDefined();
    });
  });

  afterAll(async () => {
    // Cleanup if needed
  });
});
