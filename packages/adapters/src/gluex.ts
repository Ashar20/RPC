import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { promClient } from 'prom-client';
import pino from 'pino';
import { Address, Hex } from 'viem';

// Prometheus metrics
const gluexLatencyHistogram = new promClient.Histogram({
  name: 'gluex_latency_ms',
  help: 'GlueX Router API latency in milliseconds',
  labelNames: ['endpoint'],
  buckets: [10, 50, 100, 200, 500, 1000, 2000]
});

const gluexErrorCounter = new promClient.Counter({
  name: 'gluex_errors_total',
  help: 'Total GlueX Router API errors',
  labelNames: ['endpoint', 'status_code']
});

const gluexSuccessCounter = new promClient.Counter({
  name: 'gluex_success_total',
  help: 'Total successful GlueX Router API calls',
  labelNames: ['endpoint']
});

export interface GlueXQuoteRequest {
  tokenIn: Address;
  tokenOut: Address;
  amountIn: string;
  fee?: number;
  recipient?: Address;
  deadline?: number;
}

export interface GlueXQuoteResponse {
  to: Address;
  data: Hex;
  value: string;
  amountOut: string;
  deadline: number;
  gasEstimate?: string;
  priceImpact?: string;
}

export class GlueXAdapter {
  private client: AxiosInstance;
  private logger: pino.Logger;
  private baseUrl: string;
  private apiKey?: string;
  private maxRetries: number = 3;
  private retryDelay: number = 1000; // 1 second

  constructor(
    baseUrl: string,
    apiKey?: string,
    logger?: pino.Logger
  ) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
    this.logger = logger || pino();
    
    this.client = axios.create({
      baseURL: baseUrl,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        ...(this.apiKey && { 'Authorization': `Bearer ${this.apiKey}` }),
      },
    });

    // Add response interceptor for metrics
    this.client.interceptors.response.use(
      (response) => {
        const latency = Date.now() - (response.config.metadata?.startTime || Date.now());
        const endpoint = response.config.url?.split('/').pop() || 'unknown';
        
        gluexLatencyHistogram.observe({ endpoint }, latency);
        gluexSuccessCounter.inc({ endpoint });
        
        return response;
      },
      (error) => {
        const statusCode = error.response?.status || 'unknown';
        const endpoint = error.config?.url?.split('/').pop() || 'unknown';
        
        gluexErrorCounter.inc({ endpoint, status_code: statusCode });
        
        // Handle rate limiting
        if (statusCode === 429) {
          this.logger.warn('GlueX rate limit hit, implementing backoff');
        }
        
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
   * Get a quote for swapping tokens
   */
  async getQuote(request: GlueXQuoteRequest): Promise<GlueXQuoteResponse> {
    const deadline = request.deadline || Math.floor(Date.now() / 1000) + 300; // 5 minutes default
    
    const quoteRequest = {
      ...request,
      deadline,
      fee: request.fee || 3000, // 0.3% default fee
    };

    return this.executeWithRetry(() => this.requestQuote(quoteRequest));
  }

  /**
   * Execute the actual quote request
   */
  private async requestQuote(request: GlueXQuoteRequest): Promise<GlueXQuoteResponse> {
    try {
      const response: AxiosResponse<GlueXQuoteResponse> = await this.client.post('/v1/quote', request);
      
      // Validate response
      if (!response.data.to || !response.data.data || !response.data.amountOut) {
        throw new Error('Invalid quote response from GlueX');
      }

      return response.data;
    } catch (error) {
      this.logger.error(`Failed to get GlueX quote: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Execute function with retry logic and jittered backoff
   */
  private async executeWithRetry<T>(
    fn: () => Promise<T>,
    attempt: number = 1
  ): Promise<T> {
    try {
      return await fn();
    } catch (error) {
      if (attempt >= this.maxRetries) {
        throw error;
      }

      // Calculate jittered backoff delay
      const baseDelay = this.retryDelay * Math.pow(2, attempt - 1);
      const jitter = Math.random() * 0.1 * baseDelay; // 10% jitter
      const delay = baseDelay + jitter;

      this.logger.info(`GlueX request failed, retrying in ${Math.round(delay)}ms (attempt ${attempt}/${this.maxRetries})`);
      
      await new Promise(resolve => setTimeout(resolve, delay));
      
      return this.executeWithRetry(fn, attempt + 1);
    }
  }

  /**
   * Health check for GlueX API
   */
  async healthCheck(): Promise<boolean> {
    try {
      // Try to get a quote for a small amount to test connectivity
      const testRequest: GlueXQuoteRequest = {
        tokenIn: '0x0000000000000000000000000000000000000000' as Address, // ETH
        tokenOut: '0x0000000000000000000000000000000000000000' as Address, // ETH (will fail but tests connectivity)
        amountIn: '1000000000000000000', // 1 ETH
      };

      try {
        await this.requestQuote(testRequest);
      } catch (error) {
        // We expect this to fail due to same token, but it proves connectivity
        if (error instanceof Error && error.message.includes('Invalid quote response')) {
          // This is expected for same token swap
          this.logger.info('GlueX health check passed (expected failure for same token)');
          return true;
        }
        throw error;
      }

      return true;
    } catch (error) {
      this.logger.error(`GlueX health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return false;
    }
  }

  /**
   * Get the current API key (masked for security)
   */
  getApiKeyInfo(): string {
    if (!this.apiKey) {
      return 'No API key configured';
    }
    return `${this.apiKey.substring(0, 8)}...${this.apiKey.substring(this.apiKey.length - 4)}`;
  }
}
