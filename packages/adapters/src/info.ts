import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { promClient } from 'prom-client';
import pino from 'pino';

// Prometheus metrics
const infoLatencyHistogram = new promClient.Histogram({
  name: 'info_latency_ms',
  help: 'Hyperliquid Info API latency in milliseconds',
  labelNames: ['endpoint'],
  buckets: [10, 50, 100, 200, 500, 1000, 2000]
});

const infoErrorCounter = new promClient.Counter({
  name: 'info_errors_total',
  help: 'Total Hyperliquid Info API errors',
  labelNames: ['endpoint', 'status_code']
});

export interface SpotMetaRequest {
  coin: string;
}

export interface SpotMetaResponse {
  coin: string;
  price: number;
  volume24h: number;
  marketCap: number;
}

export interface L2BookRequest {
  coin: string;
  limit?: number;
}

export interface L2BookResponse {
  coin: string;
  bids: Array<[number, number]>; // [price, size]
  asks: Array<[number, number]>; // [price, size]
}

export class HyperliquidInfoAdapter {
  private client: AxiosInstance;
  private logger: pino.Logger;
  private baseUrl: string;

  constructor(baseUrl: string, logger?: pino.Logger) {
    this.baseUrl = baseUrl;
    this.logger = logger || pino();
    
    this.client = axios.create({
      baseURL: baseUrl,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add response interceptor for metrics
    this.client.interceptors.response.use(
      (response) => {
        const latency = Date.now() - (response.config.metadata?.startTime || Date.now());
        infoLatencyHistogram.observe({ endpoint: response.config.url?.split('/').pop() || 'unknown' }, latency);
        return response;
      },
      (error) => {
        const statusCode = error.response?.status || 'unknown';
        const endpoint = error.config?.url?.split('/').pop() || 'unknown';
        infoErrorCounter.inc({ endpoint, status_code: statusCode });
        return Promise.reject(error);
      }
    );

    // Add request interceptor for timing
    this.client.interceptors.request.use((config) => {
      config.metadata = { startTime: Date.now() };
      return config;
    });
  }

  /**
   * Get spot market metadata for a coin
   */
  async getSpotMeta(request: SpotMetaRequest): Promise<SpotMetaResponse> {
    try {
      const response: AxiosResponse<SpotMetaResponse> = await this.client.post('/spotMeta', request);
      return response.data;
    } catch (error) {
      this.logger.error(`Failed to get spot meta for ${request.coin}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get L2 order book for a coin with pagination support
   */
  async getL2Book(request: L2BookRequest): Promise<L2BookResponse> {
    try {
      const limit = Math.min(request.limit || 500, 500); // Respect 500-item pagination
      
      const response: AxiosResponse<L2BookResponse> = await this.client.post('/l2Book', {
        ...request,
        limit
      });
      
      return response.data;
    } catch (error) {
      this.logger.error(`Failed to get L2 book for ${request.coin}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Get paginated results with time-window pagination
   */
  async getPaginatedResults<T>(
    endpoint: string,
    request: any,
    pageSize: number = 500
  ): Promise<T[]> {
    const results: T[] = [];
    let offset = 0;
    let hasMore = true;

    while (hasMore) {
      try {
        const response: AxiosResponse<T[]> = await this.client.post(endpoint, {
          ...request,
          limit: pageSize,
          offset
        });

        const pageResults = response.data;
        results.push(...pageResults);

        // Check if we have more results
        if (pageResults.length < pageSize) {
          hasMore = false;
        } else {
          offset += pageSize;
        }

        // Add small delay to respect rate limits
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        this.logger.error(`Failed to get paginated results from ${endpoint}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        throw error;
      }
    }

    return results;
  }

  /**
   * Smoke test for health checks
   */
  async smokeInfo(): Promise<boolean> {
    try {
      // Try to get spot meta for a common token
      await this.getSpotMeta({ coin: 'HYPE' });
      this.logger.info('Hyperliquid Info smoke test passed');
      return true;
    } catch (error) {
      this.logger.error(`Hyperliquid Info smoke test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return false;
    }
  }

  /**
   * Health check for the Info API
   */
  async healthCheck(): Promise<boolean> {
    try {
      const startTime = Date.now();
      await this.smokeInfo();
      const latency = Date.now() - startTime;
      
      this.logger.info(`Info API health check passed, latency: ${latency}ms`);
      return true;
    } catch (error) {
      this.logger.error(`Info API health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return false;
    }
  }
}
