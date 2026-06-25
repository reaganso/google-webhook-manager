import { SecureStorage } from '@mondaycom/apps-sdk';
import logger from './logger';

const secureStorage = new SecureStorage();

const secureStorageSet = async (key: string, value: unknown): Promise<void> => {
  try {
    // The SDK handles primitives (e.g. our token string) and objects on its
    // own, so we pass the value through as-is and let it round-trip cleanly.
    await secureStorage.set(key, value as Parameters<typeof secureStorage.set>[1]);
  } catch (error) {
    logger.error(`Error setting item with key ${key}:`, {
      error: error as Error,
    });
    throw new Error(`Failed to set item with key ${key}`);
  }
};

const secureStorageGet = async (key: string): Promise<unknown> => {
  try {
    // The SDK returns the stored value directly (a string for our token) or
    // null when the key is missing. We must NOT JSON.parse it here: parsing a
    // missing/empty value throws and gets mistaken for an auth failure.
    const response = await secureStorage.get(key);
    return response ?? null;
  } catch (error) {
    logger.error(`Error getting item with key ${key}:`, {
      error: error as Error,
    });
    throw new Error(`Failed to get item with key ${key}`);
  }
};

const secureStorageDelete = async (key: string): Promise<void> => {
  try {
    await secureStorage.delete(key);
  } catch (error) {
    logger.error(`Error deleting item with key ${key}:`, {
      error: error as Error,
    });
    throw new Error(`Failed to delete item with key ${key}`);
  }
};

export { secureStorageSet, secureStorageGet, secureStorageDelete };
