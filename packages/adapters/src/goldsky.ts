import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { promClient } from 'prom-client';
import pino from 'pino';
import { Address } from 'viem';
import { BorrowerData } from '@hl-liquidator/core';

// Prometheus metrics
const goldskyLatencyHistogram = new promClient.Histogram({
  name: 'goldsky_latency_ms',
  help: 'Goldsky API latency in milliseconds',
  labelNames: ['endpoint'],
  buckets: [10, 50, 100, 200, 500, 1000, 2000]
});

const goldskyErrorCounter = new promClient.Counter({
  name: 'goldsky_errors_total',
  help: 'Total Goldsky API errors',
  labelNames: ['endpoint', 'status_code']
});

export interface GoldskyQueryRequest {
  query: string;
  variables?: Record<string, any>;
}

export interface BorrowerEvent {
  id: string;
  user: Address;
  totalDebtWei: string;
  blockNumber: number;
  blockTimestamp: number;
  transactionHash: string;
}

export interface BorrowerQueryResult {
  borrowers: BorrowerEvent[];
}

export class GoldskyAdapter {
  private client: AxiosInstance;
  private logger: pino.Logger;
  private subgraphUrl: string;
  private borrowers: Map<Address, BorrowerData> = new Map();
  private lastBackfillBlock: number = 0;
  private isStreaming: boolean = false;

  constructor(subgraphUrl: string, logger?: pino.Logger) {
    this.subgraphUrl = subgraphUrl;
    this.logger = logger || pino();
    
    this.client = axios.create({
      baseURL: subgraphUrl,
      timeout: 30000,
      headers: { 'Content-Type': 'application/json' },
    });

    // Add interceptors for metrics
    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    this.client.interceptors.response.use(
      (response) => {
        const latency = Date.now() - (response.config.metadata?.startTime || Date.now());
        const endpoint = response.config.url?.split('/').pop() || 'unknown';
        goldskyLatencyHistogram.observe({ endpoint }, latency);
        return response;
      },
      (error) => {
        const statusCode = error.response?.status || 'unknown';
        const endpoint = error.config?.url?.split('/').pop() || 'unknown';
        goldskyErrorCounter.inc({ endpoint, status_code: statusCode });
        return Promise.reject(error);
      }
    );

    this.client.interceptors.request.use((config) => {
      config.metadata = { startTime: Date.now() };
      return config;
    });
  }

  async backfillBorrowers(): Promise<void> {
    try {
      this.logger.info('Starting borrower backfill from last 10k blocks...');
      const currentBlock = await this.getCurrentBlockNumber();
      const fromBlock = Math.max(0, currentBlock - 10000);
      this.lastBackfillBlock = fromBlock;

      const result = await this.queryBorrowers(fromBlock, currentBlock);
      
      for (const borrower of result.borrowers) {
        this.borrowers.set(borrower.user, {
          user: borrower.user,
          totalDebtWei: BigInt(borrower.totalDebtWei),
          lastUpdated: borrower.blockTimestamp * 1000
        });
      }

      this.logger.info(`Backfilled ${result.borrowers.length} borrowers`);
    } catch (error) {
      this.logger.error(`Failed to backfill borrowers: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  private async queryBorrowers(fromBlock: number, toBlock: number): Promise<BorrowerQueryResult> {
    const query = `
      query GetBorrowerEvents($fromBlock: Int!, $toBlock: Int!) {
        borrowers(
          where: { blockNumber_gte: $fromBlock, blockNumber_lte: $toBlock }
          orderBy: blockNumber
          orderDirection: desc
          first: 1000
        ) {
          id
          user
          totalDebtWei
          blockNumber
          blockTimestamp
          transactionHash
        }
      }
    `;

    return this.executeQuery({ query, variables: { fromBlock, toBlock } });
  }

  private async executeQuery<T>(request: GoldskyQueryRequest): Promise<T> {
    try {
      const response: AxiosResponse<{ data: T; errors?: any[] }> = await this.client.post('', request);
      
      if (response.data.errors && response.data.errors.length > 0) {
        throw new Error(`GraphQL errors: ${response.data.errors.map(e => e.message).join(', ')}`);
      }

      return response.data.data;
    } catch (error) {
      this.logger.error(`Failed to execute Goldsky query: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  private async getCurrentBlockNumber(): Promise<number> {
    const query = `
      query GetCurrentBlock {
        _meta {
          block {
            number
          }
        }
      }
    `;

    try {
      const result = await this.executeQuery<{ _meta: { block: { number: number } } }>({ query });
      return result._meta.block.number;
    } catch (error) {
      this.logger.warn('Failed to get current block number, using fallback');
      return Math.floor(Date.now() / 1000) * 12;
    }
  }

  getActiveBorrowers(): BorrowerData[] {
    return Array.from(this.borrowers.values());
  }

  getBorrowerCount(): number {
    return this.borrowers.size;
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.getCurrentBlockNumber();
      this.logger.info('Goldsky health check passed');
      return true;
    } catch (error) {
      this.logger.error(`Goldsky health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return false;
    }
  }
}
