import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useFocusEffect } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { exportEntriesToCsv } from '@/lib/export';
import {
    cancelAllReminders,
    requestNotifPermission,
    scheduleDailyCheckIn,
    scheduleTestIn
} from '@/lib/notifications';
import { Entry, getTodayEntry } from '@/lib/storage';

export default function HomeScreen() {
  const [todayEntry, setTodayEntry] = useState<Entry | null>(null);
  const [weekMoods, setWeekMoods] = useState<(number | null)[]>([]);

  useFocusEffect(
    React.useCallback(() => {
      loadTodayEntry();
      loadWeekMoods();
    }, [])
  );

  const loadTodayEntry = async () => {
    const entry = await getTodayEntry();
    setTodayEntry(entry);
  };

  const loadWeekMoods = async () => {
    const moods: (number | null)[] = [];
    const today = new Date();
    
    // Load last 30 days instead of 7 days
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      const key = `entry:${dateString}`;
      
      try {
        const stored = await AsyncStorage.getItem(key);
        if (stored) {
          const entry = JSON.parse(stored);
          moods.push(entry.mood);
        } else {
          moods.push(null);
        }
      } catch (error) {
        moods.push(null);
      }
    }
    setWeekMoods(moods);
  };

  const handleCheckIn = () => {
    router.push('/check-in' as any);
  };

  const handleViewHistory = () => {
    router.push('/history' as any);
  };

  const handleSettings = () => {
    router.push('/profile' as any);
  };

  const handleStats = () => {
    router.push('/stats' as any);
  };

  const handleScheduleReminder = async () => {
    const hasPermission = await requestNotifPermission();
    if (hasPermission) {
      await scheduleDailyCheckIn();
    }
  };

  const handleCancelReminders = async () => {
    await cancelAllReminders();
  };

  const handleTestNotification = async () => {
    await scheduleTestIn(10);
  };

  const handleExportData = async () => {
    await exportEntriesToCsv();
  };

  const getMoodEmoji = (mood: number | null) => {
    if (!mood) return '○';
    const emojis = ['😢', '😕', '😐', '🙂', '😊'];
    return emojis[mood - 1];
  };

  const getMoodColor = (mood: number | null, isToday: boolean) => {
    if (!mood) return isToday ? '#FF9800' : '#E0E0E0';
    const colors = ['#F44336', '#FF9800', '#FFC107', '#4CAF50', '#2196F3'];
    return isToday ? colors[mood - 1] : colors[mood - 1] + '80';
  };

  const getStatusText = () => {
    if (todayEntry) {
      return `Checked in with mood ${todayEntry.mood}`;
    }
    return 'Not yet checked in today';
  };

  const getStatusColor = () => {
    return todayEntry ? '#4CAF50' : '#FF9800';
  };

  const getDayLabel = (index: number) => {
    const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    return days[index];
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.title}>Welcome back</Text>
          
          <Button 
            title="Check In" 
            onPress={handleCheckIn}
            style={styles.checkInButton}
            textStyle={styles.checkInButtonText}
          />

          <Card style={styles.statusCard}>
            <Text style={styles.statusTitle}>Today's Status</Text>
            <Text style={[styles.statusText, { color: getStatusColor() }]}>
              {getStatusText()}
            </Text>
            {!todayEntry && (
              <Button 
                title="Check in now" 
                onPress={handleCheckIn}
                variant="secondary"
                style={styles.checkInNowButton}
              />
            )}
          </Card>

          <Card style={styles.moodCard}>
            <Text style={styles.sectionTitle}>This Week</Text>
            <View style={styles.moodCircles}>
              {weekMoods.map((mood, index) => (
                <View key={index} style={styles.moodCircleContainer}>
                  <View 
                    style={[
                      styles.moodCircle, 
                      { 
                        backgroundColor: getMoodColor(mood, index === 6),
                        borderColor: index === 6 ? '#333' : 'transparent',
                        borderWidth: index === 6 ? 2 : 0,
                      }
                    ]}
                  >
                    <Text style={styles.moodCircleText}>
                      {getMoodEmoji(mood)}
                    </Text>
                  </View>
                  <Text style={styles.dayLabel}>{getDayLabel(index)}</Text>
                </View>
              ))}
            </View>
          </Card>

          <View style={styles.moodRow}>
            <Text style={styles.moodRowTitle}>This Month</Text>
            <View style={styles.moodCircles}>
              {weekMoods.slice(-7).map((mood, index) => (
                <View key={index} style={styles.moodCircleContainer}>
                  <View 
                    style={[
                      styles.moodCircle, 
                      { 
                        backgroundColor: getMoodColor(mood, index === 6),
                        borderColor: index === 6 ? '#333' : 'transparent',
                        borderWidth: index === 6 ? 2 : 0,
                      }
                    ]}
                  >
                    <Text style={styles.moodCircleText}>
                      {getMoodEmoji(mood)}
                    </Text>
                  </View>
                  <Text style={styles.dayLabel}>{getDayLabel(index)}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.monthNote}>Showing last 7 days of 30-day data</Text>
          </View>

          <View style={styles.actionsSection}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            
            <Button 
              title="View History" 
              onPress={handleViewHistory}
              style={styles.actionButton}
            />
            
            <Button 
              title="Stats" 
              onPress={handleStats}
              variant="secondary"
              style={styles.actionButton}
            />
            
            <Button 
              title="Settings" 
              onPress={handleSettings}
              variant="secondary"
              style={styles.actionButton}
            />
          </View>

          <View style={styles.notificationSection}>
            <Text style={styles.sectionTitle}>Notifications</Text>
            
            <Button 
              title="Schedule daily 8pm reminder" 
              onPress={handleScheduleReminder}
              variant="secondary"
              style={styles.notificationButton}
            />
            
            <Button 
              title="Cancel reminders" 
              onPress={handleCancelReminders}
              variant="secondary"
              style={styles.notificationButton}
            />
            
            <Button 
              title="Send test in 10s" 
              onPress={handleTestNotification}
              variant="secondary"
              style={styles.testButton}
            />
            
            <Button 
              title="Export my data (CSV)" 
              onPress={handleExportData}
              variant="secondary"
              style={styles.exportButton}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 32,
    color: '#1A1A1A',
  },
  checkInButton: {
    marginBottom: 24,
    paddingVertical: 20,
    paddingHorizontal: 32,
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
  checkInButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  statusCard: {
    marginBottom: 24,
    alignItems: 'center',
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
    textAlign: 'center',
  },
  statusText: {
    fontSize: 18,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 16,
  },
  checkInNowButton: {
    minWidth: 160,
  },
  moodCard: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
    color: '#333',
    textAlign: 'center',
  },
  moodCircles: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  moodCircleContainer: {
    alignItems: 'center',
  },
  moodCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  moodCircleText: {
    fontSize: 20,
  },
  dayLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  actionsSection: {
    marginBottom: 24,
  },
  actionButton: {
    marginBottom: 12,
  },
  notificationSection: {
    marginBottom: 24,
  },
  notificationButton: {
    marginBottom: 12,
  },
  testButton: {
    marginBottom: 12,
  },
  exportButton: {
    marginBottom: 12,
  },
  moodRow: {
    marginBottom: 24,
  },
  moodRowTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
    textAlign: 'center',
  },
  monthNote: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
}); 