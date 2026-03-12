import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  SOCIOS: '@futsal/socios',
  PAGOS: '@futsal/pagos',
  TORNEOS: '@futsal/torneos',
  TAREAS: '@futsal/tareas',
  CLUB: '@futsal/club',
};

export const storage = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const data = await AsyncStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error(`Error reading ${key}:`, error);
      return null;
    }
  },

  async set<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error writing ${key}:`, error);
    }
  },

  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing ${key}:`, error);
    }
  },

  KEYS,
};
