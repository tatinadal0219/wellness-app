import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Alert } from 'react-native';
import { Entry } from './storage';

export const exportEntriesToCsv = async (): Promise<boolean> => {
  try {
    // Get all keys from AsyncStorage
    const keys = await AsyncStorage.getAllKeys();
    const entryKeys = keys.filter(key => key.startsWith('entry:'));
    
    if (entryKeys.length === 0) {
      Alert.alert('No Data', 'No entries found to export.');
      return false;
    }

    // Sort keys by date (newest first)
    entryKeys.sort((a, b) => b.localeCompare(a));

    // Fetch all entries
    const entries: Entry[] = [];
    for (const key of entryKeys) {
      try {
        const stored = await AsyncStorage.getItem(key);
        if (stored) {
          const entry = JSON.parse(stored);
          entries.push(entry);
        }
      } catch (error) {
        console.error(`Error loading entry from ${key}:`, error);
      }
    }

    if (entries.length === 0) {
      Alert.alert('No Data', 'No valid entries found to export.');
      return false;
    }

    // Create CSV content
    const csvHeader = 'date,mood,note\n';
    const csvRows = entries.map(entry => {
      const date = entry.date;
      const mood = entry.mood;
      const note = entry.note ? `"${entry.note.replace(/"/g, '""')}"` : '';
      return `${date},${mood},${note}`;
    }).join('\n');
    
    const csvContent = csvHeader + csvRows;

    // Generate filename with current date
    const now = new Date();
    const timestamp = now.toISOString().split('T')[0];
    const filename = `wellness-entries-${timestamp}.csv`;

    // Get the documents directory
    const documentsDir = FileSystem.documentDirectory;
    if (!documentsDir) {
      Alert.alert('Error', 'Could not access documents directory.');
      return false;
    }

    const fileUri = `${documentsDir}${filename}`;

    // Write CSV file
    await FileSystem.writeAsStringAsync(fileUri, csvContent, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    // Check if sharing is available
    const isSharingAvailable = await Sharing.isAvailableAsync();
    
    if (isSharingAvailable) {
      // Share the file
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/csv',
        dialogTitle: 'Export Wellness Data',
        UTI: 'public.comma-separated-values-text',
      });
      
      Alert.alert(
        'Export Successful!',
        `Your wellness data has been exported to ${filename} and is ready to share.`
      );
    } else {
      // If sharing is not available, just show success message
      Alert.alert(
        'Export Successful!',
        `Your wellness data has been saved to ${filename} in your documents folder.`
      );
    }

    return true;
  } catch (error) {
    console.error('Error exporting entries:', error);
    Alert.alert(
      'Export Failed',
      'There was an error exporting your data. Please try again.'
    );
    return false;
  }
}; 