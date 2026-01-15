/**
 * Network & Wallet Validation Utilities
 * Validation for network connection, wallet state, and permissions
 */

import { arbitrumSepolia } from 'wagmi/chains';
import { ValidationResult } from './inputValidation';

/**
 * Validate user is connected to correct network
 * @param chainId - Current chain ID
 * @param expectedChainId - Expected chain ID (defaults to Arbitrum Sepolia)
 * @returns ValidationResult
 */
export function validateNetwork(
  chainId?: number,
  expectedChainId: number = arbitrumSepolia.id
): ValidationResult {
  if (!chainId) {
    return {
      isValid: false,
      error: 'Network not connected. Please connect your wallet.'
    };
  }

  if (chainId !== expectedChainId) {
    const networkName = expectedChainId === arbitrumSepolia.id ? 'Arbitrum Sepolia' : `Chain ID ${expectedChainId}`;
    return {
      isValid: false,
      error: `Wrong network. Please switch to ${networkName}`
    };
  }

  return { isValid: true };
}

/**
 * Validate wallet is connected
 * @param address - Wallet address
 * @returns ValidationResult
 */
export function validateWalletConnection(address?: string): ValidationResult {
  if (!address) {
    return {
      isValid: false,
      error: 'Wallet not connected. Please connect your wallet to continue.'
    };
  }

  return { isValid: true };
}

/**
 * Validate token approval
 * @param token - Token address
 * @param spender - Spender address (typically the protocol contract)
 * @param amount - Amount to be spent
 * @param currentAllowance - Current allowance
 * @returns ValidationResult
 */
export function validateTokenApproval(
  token: string,
  spender: string,
  amount: bigint,
  currentAllowance: bigint
): ValidationResult {
  if (!token || !spender) {
    return {
      isValid: false,
      error: 'Invalid token or spender address'
    };
  }

  if (currentAllowance < amount) {
    return {
      isValid: false,
      error: 'Insufficient token allowance. Please approve the token first.'
    };
  }

  return { isValid: true };
}

/**
 * Validate wallet has required permissions
 * This is a placeholder - extend based on specific permission requirements
 * @returns ValidationResult
 */
export function validatePermissions(): ValidationResult {
  // Check if wallet is locked or has required permissions
  // This is a basic implementation - extend as needed

  if (typeof window === 'undefined') {
    return {
      isValid: false,
      error: 'Window object not available'
    };
  }

  // Check if Ethereum provider exists
  if (!window.ethereum) {
    return {
      isValid: false,
      error: 'No Ethereum wallet detected. Please install MetaMask or another Web3 wallet.'
    };
  }

  return { isValid: true };
}

/**
 * Validate chain is supported
 * @param chainId - Chain ID to validate
 * @param supportedChains - List of supported chain IDs
 * @returns ValidationResult
 */
export function validateSupportedChain(
  chainId?: number,
  supportedChains: number[] = [arbitrumSepolia.id]
): ValidationResult {
  if (!chainId) {
    return {
      isValid: false,
      error: 'No chain detected'
    };
  }

  if (!supportedChains.includes(chainId)) {
    return {
      isValid: false,
      error: `Chain ID ${chainId} is not supported. Please switch to a supported network.`
    };
  }

  return { isValid: true };
}

/**
 * Validate wallet signature capability
 * @param address - Wallet address
 * @returns ValidationResult
 */
export function validateSignatureCapability(address?: string): ValidationResult {
  if (!address) {
    return {
      isValid: false,
      error: 'No wallet address provided'
    };
  }

  // Basic validation - can be extended with actual signature check
  if (!address.startsWith('0x') || address.length !== 42) {
    return {
      isValid: false,
      error: 'Invalid wallet address format'
    };
  }

  return { isValid: true };
}
