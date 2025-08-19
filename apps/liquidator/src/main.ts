import dotenv from 'dotenv';
import pino from 'pino';

// Load environment variables
dotenv.config();

// Initialize logger
const logger = pino({
  level: process.env.LOG_LEVEL || 'info'
});

class HLiquidatorPro {
  private isRunning: boolean = false;

  constructor() {
    this.validateEnvironment();
  }

  private validateEnvironment(): void {
    const required = [
      'HYPEREVM_RPC_URL',
      'HL_INFO_URL',
      'GLUEX_BASE',
      'POOL_ADDRESSES_PROVIDER'
    ];

    const missing = required.filter(key => !process.env[key]);
    if (missing.length > 0) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
  }

  async start(): Promise<void> {
    try {
      logger.info('HL-Liquidator-Pro starting...');
      this.isRunning = true;
      logger.info('HL-Liquidator-Pro started successfully');
    } catch (error) {
      logger.error('Failed to start liquidator:', error);
      process.exit(1);
    }
  }

  stop(): void {
    this.isRunning = false;
    logger.info('HL-Liquidator-Pro stopped');
  }
}

async function main() {
  try {
    const liquidator = new HLiquidatorPro();
    await liquidator.start();

    process.on('SIGINT', () => {
      logger.info('Shutting down gracefully...');
      liquidator.stop();
      process.exit(0);
    });

  } catch (error) {
    logger.error('Failed to start application:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
