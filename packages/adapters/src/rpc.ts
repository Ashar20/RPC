import { 
  createPublicClient, 
  createWalletClient, 
  http, 
  PublicClient, 
  WalletClient,
  Address,
  Chain,
  getBlock,
  getGasPrice,
  getTransactionCount
} from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { hyperevmTestnet } from 'viem/chains';
import { promClient } from 'prom-client';
import pino from 'pino';

// Prometheus metrics
const rpcLatencyHistogram = new promClient.Histogram({
  name: 'rpc_latency_ms',
  help: 'RPC call latency in milliseconds',
  labelNames: ['operation'],
  buckets: [10, 50, 100, 200, 500, 1000, 2000]
});

const rpcErrorCounter = new promClient.Counter({
  name: 'rpc_errors_total',
  help: 'Total RPC errors',
  labelNames: ['operation', 'error_type']
});

export class RPCAdapter {
  private publicClient: PublicClient;
  private walletClient: WalletClient;
  private logger: pino.Logger;
  private rpcUrls: string[];
  private currentRpcIndex: number = 0;

  constructor(
    rpcUrls: string[],
    privateKey?: string,
    logger?: pino.Logger
  ) {
    this.rpcUrls = rpcUrls;
    this.logger = logger || pino();
    
    // Create clients with the first RPC URL
    this.publicClient = this.createPublicClient(this.rpcUrls[0]);
    this.walletClient = privateKey 
      ? this.createWalletClient(this.rpcUrls[0], privateKey)
      : this.createWalletClient(this.rpcUrls[0]);
  }

  private createPublicClient(rpcUrl: string): PublicClient {
    return createPublicClient({
      chain: hyperevmTestnet,
      transport: http(rpcUrl, {
        timeout: 10000, // 10 second timeout
      }),
    });
  }

  private createWalletClient(rpcUrl: string, privateKey?: string): WalletClient {
    const account = privateKey ? privateKeyToAccount(privateKey as `0x${string}`) : undefined;
    
    return createWalletClient({
      chain: hyperevmTestnet,
      transport: http(rpcUrl, {
        timeout: 10000,
      }),
      account,
    });
  }

  /**
   * Rotate to the next RPC endpoint
   */
  private rotateRPC(): void {
    this.currentRpcIndex = (this.currentRpcIndex + 1) % this.rpcUrls.length;
    const newRpcUrl = this.rpcUrls[this.currentRpcIndex];
    
    this.logger.info(`Rotating to RPC: ${newRpcUrl}`);
    
    this.publicClient = this.createPublicClient(newRpcUrl);
    this.walletClient = this.createWalletClient(newRpcUrl);
  }

  /**
   * Get the latest block with latency tracking
   */
  async getLatestBlock() {
    const timer = rpcLatencyHistogram.startTimer({ operation: 'getLatestBlock' });
    
    try {
      const block = await this.publicClient.getBlock();
      timer({ status: 'success' });
      return block;
    } catch (error) {
      timer({ status: 'error' });
      rpcErrorCounter.inc({ operation: 'getLatestBlock', error_type: 'rpc_error' });
      
      this.logger.error(`Failed to get latest block: ${error instanceof Error ? error.message : 'Unknown error'}`);
      this.rotateRPC();
      
      // Retry with new RPC
      return this.publicClient.getBlock();
    }
  }

  /**
   * Get gas price with latency tracking
   */
  async getGasPrice() {
    const timer = rpcLatencyHistogram.startTimer({ operation: 'getGasPrice' });
    
    try {
      const gasPrice = await this.publicClient.getGasPrice();
      timer({ status: 'success' });
      return gasPrice;
    } catch (error) {
      timer({ status: 'error' });
      rpcErrorCounter.inc({ operation: 'getGasPrice', error_type: 'rpc_error' });
      
      this.logger.error(`Failed to get gas price: ${error instanceof Error ? error.message : 'Unknown error'}`);
      this.rotateRPC();
      
      // Retry with new RPC
      return this.publicClient.getGasPrice();
    }
  }

  /**
   * Get transaction count (nonce) for an address
   */
  async getTransactionCount(address: Address) {
    const timer = rpcLatencyHistogram.startTimer({ operation: 'getTransactionCount' });
    
    try {
      const nonce = await this.publicClient.getTransactionCount({ address });
      timer({ status: 'success' });
      return nonce;
    } catch (error) {
      timer({ status: 'error' });
      rpcErrorCounter.inc({ operation: 'getTransactionCount', error_type: 'rpc_error' });
      
      this.logger.error(`Failed to get transaction count for ${address}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      this.rotateRPC();
      
      // Retry with new RPC
      return this.publicClient.getTransactionCount({ address });
    }
  }

  /**
   * Health check for RPC connectivity
   */
  async healthCheck(): Promise<boolean> {
    try {
      const startTime = Date.now();
      await this.getLatestBlock();
      const latency = Date.now() - startTime;
      
      this.logger.info(`RPC health check passed, latency: ${latency}ms`);
      return true;
    } catch (error) {
      this.logger.error(`RPC health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return false;
    }
  }

  getPublicClient(): PublicClient {
    return this.publicClient;
  }

  getWalletClient(): WalletClient {
    return this.walletClient;
  }

  getCurrentRPCUrl(): string {
    return this.rpcUrls[this.currentRpcIndex];
  }
}
