/**
 * Transaction Validation Utilities
 * Validation for transaction-related checks (balance, gas, slippage)
 */

import { parseEther } from 'viem';
import { ValidationResult } from './inputValidation';

/**
 * Validate user has sufficient balance for transaction
 * @param amount - Amount to transact
 * @param balance - User's current balance
 * @returns ValidationResult
 */
export function validateBalance(amount: bigint, balance: bigint): ValidationResult {
  if (amount > balance) {
    return { isValid: false, error: 'Insufficient balance for this transaction' };
  }

  // Warning if using >95% of balance
  if (amount > (balance * 95n) / 100n) {
    return {
      isValid: true,
      warning: 'Using most of your balance. Consider keeping some for gas fees.'
    };
  }

  return { isValid: true };
}

/**
 * Validate user has sufficient ETH for gas
 * @param gasEstimate - Estimated gas cost in wei
 * @param ethBalance - User's ETH balance
 * @returns ValidationResult
 */
export function validateGasBalance(gasEstimate: bigint, ethBalance: bigint): ValidationResult {
  if (gasEstimate > ethBalance) {
    return { isValid: false, error: 'Insufficient ETH for gas fees' };
  }

  // Warning if ETH balance after gas would be very low
  const remainingBalance = ethBalance - gasEstimate;
  if (remainingBalance < parseEther('0.001')) {
    return {
      isValid: true,
      warning: 'Low ETH balance after gas. Consider keeping more for future transactions.'
    };
  }

  return { isValid: true };
}

/**
 * Validate slippage tolerance
 * @param slippage - Slippage percentage (e.g., 0.5 for 0.5%)
 * @returns ValidationResult
 */
export function validateSlippage(slippage: number): ValidationResult {
  if (slippage < 0) {
    return { isValid: false, error: 'Slippage cannot be negative' };
  }

  if (slippage > 50) {
    return { isValid: false, error: 'Slippage cannot exceed 50%' };
  }

  if (slippage > 5) {
    return {
      isValid: true,
      warning: 'High slippage tolerance. You may receive less than expected.'
    };
  }

  if (slippage < 0.1) {
    return {
      isValid: true,
      warning: 'Very low slippage. Transaction may fail if price moves.'
    };
  }

  return { isValid: true };
}

/**
 * Validate gas estimate is reasonable
 * @param gasEstimate - Estimated gas in wei
 * @returns ValidationResult
 */
export function validateGasEstimate(gasEstimate: bigint): ValidationResult {
  // Extremely high gas estimate (>0.05 ETH) - likely an error
  if (gasEstimate > parseEther('0.05')) {
    return {
      isValid: true,
      warning: 'Unusually high gas estimate. Transaction may be complex or gas prices are very high.'
    };
  }

  return { isValid: true };
}

/**
 * Validate network fee is reasonable
 * @param fee - Network fee in wei
 * @returns ValidationResult
 */
export function validateNetworkFee(fee: bigint): ValidationResult {
  if (fee > parseEther('0.1')) {
    return {
      isValid: true,
      warning: 'Network fee is unusually high. Consider waiting for lower gas prices.'
    };
  }

  return { isValid: true };
}
