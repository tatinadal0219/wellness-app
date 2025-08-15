import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { Entry, saveTodayEntry } from '@/lib/storage';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CheckInScreen() {
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [note, setNote] = useState('');

  const handleMoodSelect = (mood: number) => {
    setSelectedMood(mood);
  };

  const handleSave = async () => {
    if (selectedMood === null) {
      Alert.alert('Please select a mood', 'Tap on one of the mood buttons to continue.');
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const entry: Entry = {
      date: today,
      mood: selectedMood,
      note: note.trim() || undefined,
    };

    const success = await saveTodayEntry(entry);
    if (success) {
      Alert.alert('Success!', 'Your check-in has been saved.', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } else {
      Alert.alert('Error', 'Failed to save your check-in. Please try again.');
    }
  };

  const getMoodEmoji = (mood: number) => {
    const emojis = ['😢', '😕', '😐', '🙂', '😊'];
    return emojis[mood - 1];
  };

  const getMoodLabel = (mood: number) => {
    const labels = ['Very Bad', 'Bad', 'Okay', 'Good', 'Great'];
    return labels[mood - 1];
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>How are you feeling?</Text>
        
        <Card style={styles.moodCard}>
          <View style={styles.moodContainer}>
            {[1, 2, 3, 4, 5].map((mood) => (
              <TouchableOpacity
                key={mood}
                style={[
                  styles.moodButton,
                  selectedMood === mood && styles.moodButtonSelected
                ]}
                onPress={() => handleMoodSelect(mood)}
                activeOpacity={0.8}
              >
                <View style={styles.moodButtonContent}>
                  <Text style={styles.moodEmoji}>{getMoodEmoji(mood)}</Text>
                  <Text style={styles.moodLabel}>{mood}</Text>
                  <Text style={styles.moodText}>{getMoodLabel(mood)}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Card style={styles.notesCard}>
          <Text style={styles.notesLabel}>Notes (optional)</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="How was your day? Any specific thoughts?"
            value={note}
            onChangeText={setNote}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            maxLength={200}
          />
          <Text style={styles.characterCount}>
            {note.length}/200 characters
          </Text>
        </Card>

        <Button 
          title="Save" 
          onPress={handleSave}
          disabled={selectedMood === null}
          style={styles.saveButton}
          textStyle={styles.saveButtonText}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 32,
    color: '#333',
  },
  moodCard: {
    marginBottom: 32,
  },
  moodContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  moodButton: {
    flex: 1,
    marginHorizontal: 4,
    backgroundColor: '#6C757D',
    padding: 16,
    minHeight: 80,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  moodButtonSelected: {
    backgroundColor: '#2196F3',
    transform: [{ scale: 1.05 }],
  },
  moodButtonContent: {
    alignItems: 'center',
  },
  moodEmoji: {
    fontSize: 28,
    marginBottom: 4,
    color: '#FFFFFF',
  },
  moodLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
    color: '#FFFFFF',
  },
  moodText: {
    fontSize: 10,
    textAlign: 'center',
    color: '#FFFFFF',
  },
  notesCard: {
    marginBottom: 32,
  },
  notesLabel: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 100,
    backgroundColor: '#FFFFFF',
  },
  characterCount: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
    marginTop: 8,
  },
  saveButton: {
    paddingVertical: 20,
    paddingHorizontal: 40,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
}); 