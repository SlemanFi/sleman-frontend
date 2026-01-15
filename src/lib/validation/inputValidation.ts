/**
 * Input Validation Utilities
 * Client-side validation for user inputs
 */

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  warning?: string;
}

/**
 * Validate amount input
 * @param amount - String representation of amount
 * @param decimals - Maximum decimal places allowed
 * @returns ValidationResult
 */
export function validateAmount(amount: string, decimals: number): ValidationResult {
  if (!amount || amount === '') {
    return { isValid: false, error: 'Amount is required' };
  }

  // Check for invalid characters
  if (!/^\d*\.?\d*$/.test(amount)) {
    return { isValid: false, error: 'Invalid amount format' };
  }

  const num = parseFloat(amount);
  if (isNaN(num) || num <= 0) {
    return { isValid: false, error: 'Amount must be greater than 0' };
  }

  // Check decimal places
  const decimalPlaces = (amount.split('.')[1] || '').length;
  if (decimalPlaces > decimals) {
    return { isValid: false, error: `Maximum ${decimals} decimal places allowed` };
  }

  // Check for very small amounts that might round to zero
  if (num < 0.000001) {
    return {
      isValid: true,
      warning: 'Amount is very small and might be rounded down in calculations'
    };
  }

  return { isValid: true };
}

/**
 * Validate Ethereum address
 * @param address - Ethereum address to validate
 * @returns ValidationResult
 */
export function validateAddress(address: string): ValidationResult {
  if (!address || address === '') {
    return { isValid: false, error: 'Address is required' };
  }

  // Basic Ethereum address validation (0x followed by 40 hex characters)
  if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
    return { isValid: false, error: 'Invalid Ethereum address format' };
  }

  return { isValid: true };
}

/**
 * Validate positive number
 * @param value - String value to validate
 * @returns ValidationResult
 */
export function validatePositiveNumber(value: string): ValidationResult {
  if (!value || value === '') {
    return { isValid: false, error: 'Value is required' };
  }

  const num = parseFloat(value);
  if (isNaN(num)) {
    return { isValid: false, error: 'Value must be a number' };
  }

  if (num < 0) {
    return { isValid: false, error: 'Value must be positive' };
  }

  return { isValid: true };
}

/**
 * Validate maximum decimal places
 * @param amount - String amount to validate
 * @param maxDecimals - Maximum decimals allowed
 * @returns ValidationResult
 */
export function validateMaxDecimals(amount: string, maxDecimals: number): ValidationResult {
  if (!amount || amount === '') {
    return { isValid: true };
  }

  const decimalPlaces = (amount.split('.')[1] || '').length;
  if (decimalPlaces > maxDecimals) {
    return {
      isValid: false,
      error: `Maximum ${maxDecimals} decimal places allowed`
    };
  }

  return { isValid: true };
}
