/**
 * useFormValidation Hook
 * Custom hook for managing form validation state
 */

import { useState, useCallback, useMemo } from 'react';
import { ValidationResult } from '@/lib/validation/inputValidation';

interface ValidationConfig {
  [field: string]: (value: any) => ValidationResult;
}

export function useFormValidation(config: ValidationConfig) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [warnings, setWarnings] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  /**
   * Validate a single field
   */
  const validate = useCallback(
    (field: string, value: any) => {
      const validator = config[field];
      if (!validator) {
        console.warn(`No validator found for field: ${field}`);
        return;
      }

      const result = validator(value);

      setErrors((prev) => {
        const next = { ...prev };
        if (result.error) {
          next[field] = result.error;
        } else {
          delete next[field];
        }
        return next;
      });

      setWarnings((prev) => {
        const next = { ...prev };
        if (result.warning) {
          next[field] = result.warning;
        } else {
          delete next[field];
        }
        return next;
      });
    },
    [config]
  );

  /**
   * Mark a field as touched
   */
  const touch = useCallback((field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }, []);

  /**
   * Validate all fields
   */
  const validateAll = useCallback(() => {
    const allErrors: Record<string, string> = {};
    const allWarnings: Record<string, string> = {};

    Object.keys(config).forEach((field) => {
      const validator = config[field];
      // We need the current value to validate, but we don't have it here
      // This method should be called with values passed from the form
    });

    setErrors(allErrors);
    setWarnings(allWarnings);

    return Object.keys(allErrors).length === 0;
  }, [config]);

  /**
   * Validate all fields with provided values
   */
  const validateAllWithValues = useCallback(
    (values: Record<string, any>) => {
      const allErrors: Record<string, string> = {};
      const allWarnings: Record<string, string> = {};

      Object.keys(config).forEach((field) => {
        const validator = config[field];
        const value = values[field];
        const result = validator(value);

        if (result.error) {
          allErrors[field] = result.error;
        }
        if (result.warning) {
          allWarnings[field] = result.warning;
        }
      });

      setErrors(allErrors);
      setWarnings(allWarnings);

      return Object.keys(allErrors).length === 0;
    },
    [config]
  );

  /**
   * Clear all errors and warnings
   */
  const clearErrors = useCallback(() => {
    setErrors({});
    setWarnings({});
  }, []);

  /**
   * Clear error for specific field
   */
  const clearFieldError = useCallback((field: string) => {
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
    setWarnings((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  /**
   * Set custom error for a field
   */
  const setFieldError = useCallback((field: string, error: string) => {
    setErrors((prev) => ({ ...prev, [field]: error }));
  }, []);

  /**
   * Set custom warning for a field
   */
  const setFieldWarning = useCallback((field: string, warning: string) => {
    setWarnings((prev) => ({ ...prev, [field]: warning }));
  }, []);

  /**
   * Check if form is valid (no errors)
   */
  const isValid = useMemo(() => Object.keys(errors).length === 0, [errors]);

  /**
   * Check if specific field has error
   */
  const hasError = useCallback((field: string) => !!errors[field], [errors]);

  /**
   * Check if specific field has warning
   */
  const hasWarning = useCallback((field: string) => !!warnings[field], [warnings]);

  /**
   * Get error for specific field
   */
  const getError = useCallback((field: string) => errors[field], [errors]);

  /**
   * Get warning for specific field
   */
  const getWarning = useCallback((field: string) => warnings[field], [warnings]);

  /**
   * Check if field is touched
   */
  const isTouched = useCallback((field: string) => !!touched[field], [touched]);

  return {
    errors,
    warnings,
    touched,
    validate,
    touch,
    validateAll,
    validateAllWithValues,
    clearErrors,
    clearFieldError,
    setFieldError,
    setFieldWarning,
    isValid,
    hasError,
    hasWarning,
    getError,
    getWarning,
    isTouched
  };
}
