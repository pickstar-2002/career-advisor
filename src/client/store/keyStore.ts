/**
 * Key Store
 * Zustand store for API key management
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { KeyStorageService, ApiKeys } from '../services/keyStorageService';

interface KeyState {
  keys: Partial<ApiKeys>;
  useTestKeys: boolean;
  isConfigured: boolean;

  setKeys: (keys: Partial<ApiKeys>) => void;
  setUseTestKeys: (useTest: boolean) => void;
  getCurrentKeys: () => ApiKeys;
  validateKeys: () => { valid: boolean; missing: string[] };
  clearKeys: () => void;
}

export const useKeyStore = create<KeyState>()(
  persist(
    (set, get) => ({
      keys: {},
      useTestKeys: false,
      isConfigured: false,

      setKeys: (keys) => {
        KeyStorageService.saveKeys(keys);
        set({ keys: { ...get().keys, ...keys } });
        // Check if configured completely
        const currentKeys = KeyStorageService.getCurrentKeys();
        const validation = KeyStorageService.validateKeys(currentKeys);
        set({ isConfigured: validation.valid });
      },

      setUseTestKeys: (useTest) => {
        KeyStorageService.setUseTest(useTest);
        set({ useTestKeys: useTest });
        const currentKeys = KeyStorageService.getCurrentKeys();
        const validation = KeyStorageService.validateKeys(currentKeys);
        set({ isConfigured: validation.valid });
      },

      getCurrentKeys: () => {
        return KeyStorageService.getCurrentKeys();
      },

      validateKeys: () => {
        const currentKeys = KeyStorageService.getCurrentKeys();
        return KeyStorageService.validateKeys(currentKeys);
      },

      clearKeys: () => {
        KeyStorageService.clearKeys();
        set({ keys: {}, isConfigured: false });
      }
    }),
    {
      name: 'key-storage',
      partialize: (state) => ({
        keys: state.keys,
        useTestKeys: state.useTestKeys,
        isConfigured: state.isConfigured
      })
    }
  )
);
