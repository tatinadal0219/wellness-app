import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { Entry, getLastMonthEntries } from '@/lib/storage';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface HistoryEntry extends Entry {
  date: string;
  mood: number;
  note?: string;
}

interface WeekGroup {
  weekStart: string;
  weekEnd: string;
  entries: HistoryEntry[];
}

export default function HistoryScreen() {
  const [weekGroups, setWeekGroups] = useState<WeekGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const entries: HistoryEntry[] = [];
      
      const today = new Date();
      for (let i = 29; i >= 0; i--) { // Changed from 13 to 29 for 30 days
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dateString = date.toISOString().split('T')[0];
        
        try {
          // Use the new storage helper
          const stored = await getLastMonthEntries();
          const entry = stored.find(e => e.date === dateString);
          
          if (entry) {
            entries.push({
              ...entry,
              date: dateString,
            });
          } else {
            entries.push({
              date: dateString,
              mood: 0, // Placeholder for no entry
            });
          }
        } catch (error) {
          console.error(`Error loading entry for ${dateString}:`, error);
          entries.push({
            date: dateString,
            mood: 0,
          });
        }
      }

      const groups: WeekGroup[] = [];
      let currentWeek: HistoryEntry[] = [];
      let currentWeekStart = '';

      entries.forEach((entry, index) => {
        const entryDate = new Date(entry.date);
        const dayOfWeek = entryDate.getDay(); // 0 for Sunday, 6 for Saturday
        
        if (dayOfWeek === 0 || index === 0) { // Start a new week on Sunday or for the very first entry
          if (currentWeek.length > 0) {
            groups.push({
              weekStart: currentWeekStart,
              weekEnd: entries[index - 1].date, // End date of previous week
              entries: currentWeek,
            });
          }
          currentWeek = [entry];
          currentWeekStart = entry.date;
        } else {
          currentWeek.push(entry);
        }
      });

      if (currentWeek.length > 0) {
        groups.push({
          weekStart: currentWeekStart,
          weekEnd: entries[entries.length - 1].date,
          entries: currentWeek,
        });
      }

      setWeekGroups(groups);
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    
    if (dateString === today.toISOString().split('T')[0]) {
      return 'Today';
    } else if (dateString === yesterday.toISOString().split('T')[0]) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  const formatWeekRange = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (startDate === endDate) {
      return formatDate(startDate);
    }
    
    const startMonth = start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const endMonth = end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    if (start.getMonth() === end.getMonth()) {
      return `${startMonth} - ${end.getDate()}`;
    } else {
      return `${startMonth} - ${endMonth}`;
    }
  };

  const getMoodEmoji = (mood: number) => {
    if (mood === 0) return '—';
    const emojis = ['😢', '😕', '😐', '🙂', '😊'];
    return emojis[mood - 1];
  };

  const getMoodLabel = (mood: number) => {
    if (mood === 0) return 'No entry';
    const labels = ['Very Bad', 'Bad', 'Okay', 'Good', 'Great'];
    return labels[mood - 1];
  };

  const renderEntry = ({ item }: { item: HistoryEntry }) => (
    <View style={styles.entryRow}>
      <View style={styles.dateColumn}>
        <Text style={styles.dateText}>{formatDate(item.date)}</Text>
      </View>
      
      <View style={styles.moodColumn}>
        <Text style={styles.moodEmoji}>{getMoodEmoji(item.mood)}</Text>
        <Text style={styles.moodLabel}>{getMoodLabel(item.mood)}</Text>
      </View>
      
      <View style={styles.noteColumn}>
        {item.note ? (
          <Text style={styles.noteText} numberOfLines={2}>
            {item.note.length > 30 ? `${item.note.substring(0, 30)}...` : item.note}
          </Text>
        ) : (
          <Text style={styles.noNoteText}>No note</Text>
        )}
      </View>
    </View>
  );

  const renderWeekHeader = ({ item }: { item: WeekGroup }) => (
    <View style={styles.weekHeader}>
      <Text style={styles.weekHeaderText}>
        {formatWeekRange(item.weekStart, item.weekEnd)}
      </Text>
    </View>
  );

  const renderWeekSection = ({ item }: { item: WeekGroup }) => (
    <View style={styles.weekSection}>
      {renderWeekHeader({ item } as any)}
      {item.entries.map((entry, index) => (
        <View key={entry.date}>
          {renderEntry({ item: entry } as any)}
          {index < item.entries.length - 1 && <View style={styles.entryDivider} />}
        </View>
      ))}
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.loadingText}>Loading history...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const hasEntries = weekGroups.some(group => 
    group.entries.some(entry => entry.mood > 0)
  );

  if (!hasEntries) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <Text style={styles.title}>History</Text>
            <Card style={styles.emptyStateCard}>
              <Text style={styles.emptyStateEmoji}>📅</Text>
              <Text style={styles.emptyStateTitle}>No entries yet</Text>
              <Text style={styles.emptyStateText}>
                Start checking in daily to see your wellness history here.
              </Text>
              <Button 
                title="Check In Now" 
                onPress={() => router.push('/check-in' as any)}
                style={styles.checkInButton}
              />
            </Card>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>History</Text>
        <Text style={styles.subtitle}>Last 30 days of wellness</Text>
        
        <FlatList
          data={weekGroups}
          renderItem={renderWeekSection}
          keyExtractor={(item) => item.weekStart}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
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
  scrollView: {
    flex: 1,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
  },
  loadingText: {
    fontSize: 18,
    textAlign: 'center',
    color: '#666',
  },
  listContainer: {
    paddingBottom: 20,
  },
  weekSection: {
    marginBottom: 30,
  },
  weekHeader: {
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginBottom: 15,
  },
  weekHeaderText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  entryRow: {
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dateColumn: {
    flex: 2,
    justifyContent: 'center',
  },
  moodColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteColumn: {
    flex: 3,
    justifyContent: 'center',
    paddingLeft: 10,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  moodEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  moodLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  noteText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  noNoteText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  entryDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: 8,
  },
  emptyStateCard: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  emptyStateEmoji: {
    fontSize: 64,
    marginBottom: 20,
  },
  emptyStateTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  checkInButton: {
    minWidth: 200,
  },
}); 