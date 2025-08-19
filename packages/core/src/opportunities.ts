import { Address, PublicClient } from 'viem';
import { LiquidationOpportunity, UserAccountData } from './types';

export class LiquidationOpportunities {
  private publicClient: PublicClient;

  constructor(publicClient: PublicClient) {
    this.publicClient = publicClient;
  }

  async getHealthFactor(user: Address): Promise<bigint> {
    // This would call the HyperLend provider
    // For now, return a placeholder
    return 1000000000000000000n; // 1.0 in wei
  }

  async findOpportunities(): Promise<LiquidationOpportunity[]> {
    // This would integrate with Goldsky and check health factors
    return [];
  }

  async isLiquidatable(user: Address): Promise<boolean> {
    const hf = await this.getHealthFactor(user);
    return Number(hf) / 1e18 < 1.0;
  }
}
