/**
 * SSR Polyfills for Browser APIs
 * Prevents errors when dependencies try to access browser-only APIs during SSR
 */

// Polyfill indexedDB for SSR
if (typeof window === 'undefined') {
  // Create a comprehensive mock for IDBRequest
  const createMockRequest = () => ({
    result: null,
    error: null,
    source: null,
    transaction: null,
    readyState: 'done',
    onsuccess: null,
    onerror: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => true,
  });

  // Create a comprehensive mock for IDBOpenDBRequest
  const createMockOpenRequest = () => ({
    ...createMockRequest(),
    onblocked: null,
    onupgradeneeded: null,
  });

  // Create comprehensive indexedDB mock
  (global as any).indexedDB = {
    open: () => createMockOpenRequest(),
    deleteDatabase: () => createMockRequest(),
    databases: () => Promise.resolve([]),
    cmp: () => 0,
  };

  // Also polyfill IDBFactory on globalThis for broader compatibility
  (globalThis as any).indexedDB = (global as any).indexedDB;

  // Mock IDBKeyRange if needed
  (global as any).IDBKeyRange = {
    only: () => ({}),
    lowerBound: () => ({}),
    upperBound: () => ({}),
    bound: () => ({}),
  };
  (globalThis as any).IDBKeyRange = (global as any).IDBKeyRange;

  // Also polyfill related storage APIs that WalletConnect might use
  (global as any).localStorage = {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
    clear: () => {},
    key: () => null,
    length: 0,
  };
  (globalThis as any).localStorage = (global as any).localStorage;

  (global as any).sessionStorage = {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
    clear: () => {},
    key: () => null,
    length: 0,
  };
  (globalThis as any).sessionStorage = (global as any).sessionStorage;
}
