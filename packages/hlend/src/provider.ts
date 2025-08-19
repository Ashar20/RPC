import { Address, PublicClient, WalletClient, getContract } from 'viem';
import { POOL_ADDRESSES_PROVIDER_ABI, POOL_ABI } from './abis';
import { UserAccountData } from '@hl-liquidator/core';

export class HyperLendProvider {
  private poolAddressesProvider: Address;
  private publicClient: PublicClient;
  private walletClient: WalletClient;

  constructor(
    poolAddressesProvider: Address,
    publicClient: PublicClient,
    walletClient: WalletClient
  ) {
    if (!poolAddressesProvider) {
      throw new Error(
        'POOL_ADDRESSES_PROVIDER is required. Please set the testnet provider address in your environment variables.'
      );
    }
    this.poolAddressesProvider = poolAddressesProvider;
    this.publicClient = publicClient;
    this.walletClient = walletClient;
  }

  /**
   * Resolves the Pool address from the PoolAddressesProvider
   * @returns The resolved Pool proxy address
   */
  async resolvePool(): Promise<Address> {
    try {
      const providerContract = getContract({
        address: this.poolAddressesProvider,
        abi: POOL_ADDRESSES_PROVIDER_ABI,
        publicClient: this.publicClient,
      });

      const poolAddress = await providerContract.read.getPool();
      
      if (!poolAddress || poolAddress === '0x0000000000000000000000000000000000000000') {
        throw new Error('Pool address resolved to zero address');
      }

      // Verify the Pool contract exists and has the expected interface
      await this.verifyPoolContract(poolAddress);

      return poolAddress;
    } catch (error) {
      throw new Error(
        `Failed to resolve Pool from provider ${this.poolAddressesProvider}: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Verifies that the Pool contract has the expected getUserAccountData function
   */
  private async verifyPoolContract(poolAddress: Address): Promise<void> {
    try {
      const poolContract = getContract({
        address: poolAddress,
        abi: POOL_ABI,
        publicClient: this.publicClient,
      });

      // Test call to getUserAccountData with zero address to verify the function exists
      // This will revert but proves the function signature is correct
      await poolContract.read.getUserAccountData({
        args: ['0x0000000000000000000000000000000000000000']
      });
    } catch (error) {
      // getUserAccountData should exist but may revert for zero address
      // We just need to verify the function signature is correct
      if (error instanceof Error && error.message.includes('execution reverted')) {
        // This is expected for zero address - function exists
        return;
      }
      throw new Error(
        `Pool contract at ${poolAddress} does not have the expected getUserAccountData function`
      );
    }
  }

  /**
   * Gets user account data from the Pool
   */
  async getUserAccountData(user: Address): Promise<UserAccountData> {
    const poolAddress = await this.resolvePool();
    
    const poolContract = getContract({
      address: poolAddress,
      abi: POOL_ABI,
      publicClient: this.publicClient,
    });

    const [
      totalCollateralBase,
      totalDebtBase,
      availableBorrowsBase,
      currentLiquidationThreshold,
      ltv,
      healthFactor
    ] = await poolContract.read.getUserAccountData({ args: [user] });

    return {
      totalCollateralBase,
      totalDebtBase,
      availableBorrowsBase,
      currentLiquidationThreshold,
      ltv,
      healthFactor
    };
  }

  /**
   * Gets the health factor for a user
   */
  async getHealthFactor(user: Address): Promise<bigint> {
    const userData = await this.getUserAccountData(user);
    return userData.healthFactor;
  }
}
