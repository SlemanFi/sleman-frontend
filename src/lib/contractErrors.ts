/**
 * Contract Error Decoder
 * Decodes smart contract errors and maps them to user-friendly messages
 */

import { ContractFunctionExecutionError } from 'viem';

export interface DecodedError {
  title: string;
  message: string;
  action?: string;
}

/**
 * Decodes borrow-related contract errors into user-friendly messages
 */
export function decodeBorrowError(error: unknown): DecodedError {
  // Handle viem ContractFunctionExecutionError
  if (error instanceof ContractFunctionExecutionError) {
    // Try to extract error details from the error message
    const errorMessage = error.message || '';
    const errorData = (error as any).data;

    console.log('[ErrorDecoder] Error details:', {
      message: errorMessage,
      name: error.name,
      data: errorData,
    });

    // Parse error message to identify specific revert reasons
    if (errorMessage.includes('InsufficientLiquidity') || errorMessage.includes('insufficient liquidity')) {
      return {
        title: 'Insufficient Pool Liquidity',
        message: 'The pool does not have enough USDC available for borrowing.',
        action: 'Try borrowing a smaller amount or add liquidity to the pool.'
      };
    }

    if (errorMessage.includes('LiquidationAlert') || errorMessage.includes('borrowValue > maxCollateralValue')) {
      return {
        title: 'Insufficient Collateral',
        message: 'Your collateral value is too low to support this borrow amount.',
        action: 'Supply more collateral or borrow a smaller amount.'
      };
    }

    if (errorMessage.includes('ZeroCollateralAmount') || errorMessage.includes('No collateral')) {
      return {
        title: 'No Collateral Supplied',
        message: 'You need to supply WETH as collateral before borrowing.',
        action: 'Go to the Supply Collateral tab first.'
      };
    }

    if (errorMessage.includes('LiquidationThresholdNotSet') || errorMessage.includes('LiquidationBonusNotSet')) {
      return {
        title: 'Protocol Not Configured',
        message: 'The protocol parameters are not properly configured.',
        action: 'Please contact the protocol administrator.'
      };
    }

    if (errorMessage.includes('ZeroPrice')) {
      return {
        title: 'Price Feed Error',
        message: 'Unable to fetch current token prices.',
        action: 'Please try again later or contact support.'
      };
    }

    if (errorMessage.includes('MaxUtilizationReached')) {
      return {
        title: 'Pool at Maximum Utilization',
        message: 'The lending pool is at maximum capacity.',
        action: 'Please wait for more liquidity to be added or try again later.'
      };
    }

    if (errorMessage.includes('NoCollateralTokens')) {
      return {
        title: 'Protocol Not Configured',
        message: 'No collateral tokens have been configured for this pool.',
        action: 'Please contact the protocol administrator.'
      };
    }

    if (errorMessage.includes('Internal JSON-RPC error')) {
      // This is usually a wrapper for other errors, try to extract more info
      if (errorData && typeof errorData === 'object') {
        const dataStr = JSON.stringify(errorData);
        if (dataStr.includes('InsufficientLiquidity')) {
          return {
            title: 'Insufficient Pool Liquidity',
            message: 'The pool does not have enough USDC available for borrowing.',
            action: 'Try borrowing a smaller amount.'
          };
        }
        if (dataStr.includes('LiquidationAlert') || dataStr.includes('collateral')) {
          return {
            title: 'Insufficient Collateral',
            message: 'Your collateral value is too low to support this borrow amount.',
            action: 'Supply more collateral or borrow a smaller amount.'
          };
        }
      }

      // Generic fallback for JSON-RPC errors
      return {
        title: 'Transaction Failed',
        message: 'The transaction could not be completed. This could be due to insufficient collateral, liquidity issues, or protocol configuration.',
        action: 'Please check your collateral balance and try borrowing a smaller amount.'
      };
    }
  }

  // Handle generic Error objects
  if (error instanceof Error) {
    const errorMessage = error.message || '';

    if (errorMessage.includes('User rejected')) {
      return {
        title: 'Transaction Rejected',
        message: 'You rejected the transaction in your wallet.',
        action: 'Please try again if you want to proceed.'
      };
    }

    return {
      title: 'Transaction Failed',
      message: errorMessage,
      action: 'Please check your inputs and try again.'
    };
  }

  // Unknown error type
  return {
    title: 'Unexpected Error',
    message: error instanceof Error ? error.message : 'An unknown error occurred.',
    action: 'Please try again or contact support if the issue persists.'
  };
}

/**
 * Enhances an error with additional user-friendly information
 */
export function enhanceError(error: unknown, context: string = 'Transaction'): Error & { title?: string; action?: string } {
  const decoded = context === 'borrow' ? decodeBorrowError(error) : { title: 'Error', message: String(error) };

  const enhanced = new Error(decoded.message) as Error & { title?: string; action?: string };
  enhanced.title = decoded.title;
  enhanced.action = decoded.action;
  (enhanced as any).originalError = error;

  return enhanced;
}
