import Card from '@/components/ui/Card';
import { getLastMonthEntries } from '@/lib/storage';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface DayData {
  date: string;
  mood: number;
  weekday: string;
  weekdayFull: string;
  weekNumber: number;
}

export default function StatsScreen() {
  const [monthData, setMonthData] = useState<DayData[]>([]);
  const [average, setAverage] = useState<number>(0);
  const [totalEntries, setTotalEntries] = useState<number>(0);
  const [completionRate, setCompletionRate] = useState<number>(0);

  useEffect(() => {
    loadMonthData();
  }, []);

  const loadMonthData = async () => {
    try {
      const entries = await getLastMonthEntries();
      const data: DayData[] = [];
      const today = new Date();
      
      // Generate data for the last 30 days
      for (let i = 29; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dateString = date.toISOString().split('T')[0];
        
        // Find if we have an entry for this date
        const entry = entries.find(e => e.date === dateString);
        const mood = entry?.mood || 0;
        
        const weekday = date.toLocaleDateString('en-US', { weekday: 'short' });
        const weekdayFull = date.toLocaleDateString('en-US', { weekday: 'long' });
        const weekNumber = Math.floor(i / 7); // 0-3 for the 4 weeks
        
        data.push({
          date: dateString,
          mood,
          weekday,
          weekdayFull,
          weekNumber,
        });
      }
      
      setMonthData(data);
      
      // Calculate statistics
      const validMoods = data.filter(day => day.mood > 0);
      setTotalEntries(validMoods.length);
      setCompletionRate(Math.round((validMoods.length / 30) * 100));
      
      if (validMoods.length > 0) {
        const sum = validMoods.reduce((acc, day) => acc + day.mood, 0);
        setAverage(Math.round((sum / validMoods.length) * 10) / 10);
      } else {
        setAverage(0);
      }
    } catch (error) {
      console.error('Error loading month data:', error);
    }
  };

  const getBarHeight = (mood: number) => {
    if (mood === 0) return 4; // Minimum height for no entry
    return Math.max(16, mood * 16); // 16px per mood level, minimum 16px
  };

  const getBarColor = (mood: number) => {
    if (mood === 0) return '#E0E0E0';
    const colors = ['#F44336', '#FF9800', '#FFC107', '#4CAF50', '#2196F3'];
    return colors[mood - 1];
  };

  const getMoodLabel = (mood: number) => {
    if (mood === 0) return 'No entry';
    const labels = ['Very Bad', 'Bad', 'Okay', 'Good', 'Great'];
    return labels[mood - 1];
  };

  const getWeekLabel = (weekNumber: number) => {
    const labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
    return labels[weekNumber];
  };

  const renderWeekChart = (weekData: DayData[], weekNumber: number) => (
    <View key={weekNumber} style={styles.weekChart}>
      <Text style={styles.weekLabel}>{getWeekLabel(weekNumber)}</Text>
      <View style={styles.chartContainer}>
        {weekData.map((day) => (
          <View key={day.date} style={styles.barContainer}>
            <View 
              style={[
                styles.bar,
                { 
                  height: getBarHeight(day.mood),
                  backgroundColor: getBarColor(day.mood),
                }
              ]}
              accessibilityLabel={`${day.weekdayFull}, mood ${day.mood > 0 ? day.mood : 'no entry'}`}
              accessibilityRole="image"
            />
            <Text style={styles.weekdayLabel}>{day.weekday}</Text>
            {day.mood > 0 && (
              <Text style={styles.moodLabel}>{day.mood}</Text>
            )}
          </View>
        ))}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.title}>Monthly Stats</Text>
          
          <Card style={styles.overviewCard}>
            <Text style={styles.sectionTitle}>30-Day Overview</Text>
            
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{average > 0 ? average.toFixed(1) : 'N/A'}</Text>
                <Text style={styles.statLabel}>Average Mood</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{totalEntries}</Text>
                <Text style={styles.statLabel}>Entries</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{completionRate}%</Text>
                <Text style={styles.statLabel}>Completion</Text>
              </View>
            </View>
            
            {average > 0 && (
              <View style={styles.trendContainer}>
                <Text style={styles.trendText}>
                  {average < 2.5 ? '📉 Trending lower' : average > 3.5 ? '📈 Trending higher' : '➡️ Stable mood'}
                </Text>
              </View>
            )}
          </Card>
          
          {/* Weekly Charts */}
          {[0, 1, 2, 3].map(weekNumber => {
            const weekData = monthData.filter(day => day.weekNumber === weekNumber);
            return renderWeekChart(weekData, weekNumber);
          })}
          
          <Card style={styles.legendCard}>
            <Text style={styles.sectionTitle}>Mood Scale</Text>
            <View style={styles.legendContainer}>
              {[1, 2, 3, 4, 5].map((mood) => (
                <View key={mood} style={styles.legendItem}>
                  <View 
                    style={[
                      styles.legendBar, 
                      { backgroundColor: getBarColor(mood) }
                    ]}
                  />
                  <Text style={styles.legendText}>
                    {mood} - {getMoodLabel(mood)}
                  </Text>
                </View>
              ))}
            </View>
            <Text style={styles.legendNote}>
              Gray bars = No entry for that day
            </Text>
          </Card>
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
  overviewCard: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 24,
    color: '#333',
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  trendContainer: {
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  trendText: {
    fontSize: 16,
    color: '#666',
    fontStyle: 'italic',
  },
  weekChart: {
    marginBottom: 24,
  },
  weekLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    paddingHorizontal: 10,
  },
  barContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 2,
  },
  bar: {
    width: 24,
    borderRadius: 3,
    marginBottom: 6,
    minHeight: 4,
  },
  weekdayLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 2,
  },
  moodLabel: {
    fontSize: 10,
    color: '#999',
  },
  legendCard: {
    marginBottom: 24,
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  legendItem: {
    alignItems: 'center',
    marginBottom: 16,
    minWidth: 80,
  },
  legendBar: {
    width: 20,
    height: 20,
    borderRadius: 3,
    marginBottom: 6,
  },
  legendText: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
  },
  legendNote: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
}); 