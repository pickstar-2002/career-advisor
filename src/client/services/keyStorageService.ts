/**
 * Key Storage Service
 * Manages API keys in localStorage
 */

const KEYS_STORAGE_KEY = 'career_advisor_keys';
const USE_TEST_KEY = 'career_advisor_use_test';

export interface ApiKeys {
  modelscopeApiKey: string;
  avatarAppId: string;
  avatarAppSecret: string;
}

// Built-in test keys (from api.txt)
export const TEST_KEYS: ApiKeys = {
  modelscopeApiKey: 'ms-85ed98e9-1a8e-41e5-8215-ee563559d069',
  avatarAppId: 'b91e4bdb81ed4567bde3ba242b9bf042',
  avatarAppSecret: '913d8ede47474927a441be29e6b560af'
};

/**
 * Key Storage Service
 */
export class KeyStorageService {
  /**
   * Save user keys to localStorage
   */
  static saveKeys(keys: Partial<ApiKeys>): void {
    const existingKeys = this.getKeys();
    const newKeys = { ...existingKeys, ...keys };
    localStorage.setItem(KEYS_STORAGE_KEY, JSON.stringify(newKeys));
  }

  /**
   * Get keys from localStorage
   */
  static getKeys(): Partial<ApiKeys> {
    const stored = localStorage.getItem(KEYS_STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return {};
      }
    }
    return {};
  }

  /**
   * Get current keys (user keys or test keys)
   */
  static getCurrentKeys(): ApiKeys {
    const useTest = localStorage.getItem(USE_TEST_KEY) === 'true';

    if (useTest) {
      return TEST_KEYS;
    }

    const userKeys = this.getKeys();
    return {
      modelscopeApiKey: userKeys.modelscopeApiKey || TEST_KEYS.modelscopeApiKey,
      avatarAppId: userKeys.avatarAppId || TEST_KEYS.avatarAppId,
      avatarAppSecret: userKeys.avatarAppSecret || TEST_KEYS.avatarAppSecret
    };
  }

  /**
   * Set whether to use test keys
   */
  static setUseTest(useTest: boolean): void {
    localStorage.setItem(USE_TEST_KEY, String(useTest));
  }

  /**
   * Check if using test keys
   */
  static isUsingTest(): boolean {
    return localStorage.getItem(USE_TEST_KEY) === 'true';
  }

  /**
   * Clear stored keys
   */
  static clearKeys(): void {
    localStorage.removeItem(KEYS_STORAGE_KEY);
  }

  /**
   * Validate if keys are complete
   */
  static validateKeys(keys: Partial<ApiKeys>): { valid: boolean; missing: string[] } {
    const required: (keyof ApiKeys)[] = ['modelscopeApiKey', 'avatarAppId', 'avatarAppSecret'];
    const missing: string[] = [];

    for (const key of required) {
      if (!keys[key] || keys[key].trim() === '') {
        missing.push(key);
      }
    }

    return {
      valid: missing.length === 0,
      missing
    };
  }
}

export default KeyStorageService;
