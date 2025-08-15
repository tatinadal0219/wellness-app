import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Entry {
  date: string;
  mood: number;
  note?: string;
}

export const getTodayEntry = async (): Promise<Entry | null> => {
  try {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    const key = `entry:${today}`;
    const stored = await AsyncStorage.getItem(key);
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error('Error getting today\'s entry:', error);
    return null;
  }
};

export const getEntryByDate = async (date: string): Promise<Entry | null> => {
  try {
    const key = `entry:${date}`;
    const stored = await AsyncStorage.getItem(key);
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error(`Error getting entry for ${date}:`, error);
    return null;
  }
};

export const getEntriesForDateRange = async (startDate: string, endDate: string): Promise<Entry[]> => {
  try {
    const entries: Entry[] = [];
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dateString = d.toISOString().split('T')[0];
      const entry = await getEntryByDate(dateString);
      if (entry) {
        entries.push(entry);
      }
    }
    
    return entries;
  } catch (error) {
    console.error('Error getting entries for date range:', error);
    return [];
  }
};

export const getLastMonthEntries = async (): Promise<Entry[]> => {
  try {
    const today = new Date();
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(today.getDate() - 29); // 30 days total (including today)
    
    const startDate = thirtyDaysAgo.toISOString().split('T')[0];
    const endDate = today.toISOString().split('T')[0];
    
    return await getEntriesForDateRange(startDate, endDate);
  } catch (error) {
    console.error('Error getting last month entries:', error);
    return [];
  }
};

export const saveTodayEntry = async (entry: Entry): Promise<boolean> => {
  try {
    const key = `entry:${entry.date}`;
    await AsyncStorage.setItem(key, JSON.stringify(entry));
    return true;
  } catch (error) {
    console.error('Error saving today\'s entry:', error);
    return false;
  }
}; 