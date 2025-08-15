import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { exportEntriesToCsv } from '@/lib/export';
import {
    cancelAllReminders,
    requestNotifPermission,
    scheduleDailyCheckIn
} from '@/lib/notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  const [reminderTime, setReminderTime] = useState({ hour: 20, minute: 0 });

  const handleScheduleReminder = async () => {
    const hasPermission = await requestNotifPermission();
    if (hasPermission) {
      const success = await scheduleDailyCheckIn(reminderTime.hour, reminderTime.minute);
      if (success) {
        Alert.alert('Success', 'Daily reminder scheduled for 8:00 PM');
      }
    }
  };

  const handleChangeTime = () => {
    const times = [
      { hour: 8, minute: 0, label: '8:00 AM' },
      { hour: 12, minute: 0, label: '12:00 PM' },
      { hour: 18, minute: 0, label: '6:00 PM' },
      { hour: 20, minute: 0, label: '8:00 PM' },
      { hour: 21, minute: 0, label: '9:00 PM' },
    ];
    
    const currentIndex = times.findIndex(t => t.hour === reminderTime.hour && t.minute === reminderTime.minute);
    const nextIndex = (currentIndex + 1) % times.length;
    const newTime = times[nextIndex];
    
    setReminderTime(newTime);
    Alert.alert(
      'Time Changed',
      `Reminder time set to ${newTime.label}. Tap "Schedule daily reminder" to apply.`
    );
  };

  const handleCancelReminders = async () => {
    Alert.alert(
      'Cancel Reminders',
      'Are you sure you want to cancel all daily reminders?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Yes, Cancel All', 
          style: 'destructive',
          onPress: async () => {
            const success = await cancelAllReminders();
            if (success) {
              Alert.alert('Success', 'All reminders have been cancelled');
            }
          }
        }
      ]
    );
  };

  const handleExportData = async () => {
    const success = await exportEntriesToCsv();
    if (success) {
      Alert.alert('Export Complete', 'Your wellness data has been exported successfully');
    }
  };

  const handleDeleteData = () => {
    Alert.alert(
      'Delete All Data',
      'This will permanently delete all your wellness check-in data. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete All Data', 
          style: 'destructive',
          onPress: async () => {
            try {
              const keys = await AsyncStorage.getAllKeys();
              const entryKeys = keys.filter(key => key.startsWith('entry:'));
              
              if (entryKeys.length === 0) {
                Alert.alert('No Data', 'No entries found to delete');
                return;
              }
              
              await AsyncStorage.multiRemove(entryKeys);
              
              Alert.alert(
                'Data Deleted', 
                `Successfully deleted ${entryKeys.length} wellness entries`
              );
            } catch (error) {
              console.error('Error deleting data:', error);
              Alert.alert('Error', 'Failed to delete data. Please try again.');
            }
          }
        }
      ]
    );
  };

  const handleCall911 = () => {
    Alert.alert(
      'Emergency Services',
      'Call 911 for immediate emergency assistance.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call 911', onPress: () => Linking.openURL('tel:911') }
      ]
    );
  };

  const handle988Lifeline = () => {
    Linking.openURL('https://988lifeline.org');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.title}>Settings</Text>
          
          {/* Reminders Section */}
          <Card style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Reminders</Text>
            
            <Button 
              title="Schedule daily reminder" 
              onPress={handleScheduleReminder}
              style={styles.sectionButton}
            />
            <Text style={styles.buttonSubtext}>
              Currently set for {reminderTime.hour.toString().padStart(2, '0')}:{reminderTime.minute.toString().padStart(2, '0')}
            </Text>
            
            <Button 
              title="Change time" 
              onPress={handleChangeTime}
              variant="secondary"
              style={styles.sectionButton}
            />
            <Text style={styles.buttonSubtext}>
              Tap to cycle through time options
            </Text>
            
            <Button 
              title="Cancel reminders" 
              onPress={handleCancelReminders}
              variant="secondary"
              style={styles.sectionButton}
            />
            <Text style={styles.buttonSubtext}>
              Stop all daily notifications
            </Text>
          </Card>

          {/* Data Section */}
          <Card style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Data</Text>
            
            <Button 
              title="Export my data (CSV)" 
              onPress={handleExportData}
              style={styles.sectionButton}
            />
            <Text style={styles.buttonSubtext}>
              Download all wellness entries
            </Text>
            
            <Button 
              title="Delete my data" 
              onPress={handleDeleteData}
              variant="danger"
              style={styles.sectionButton}
            />
            <Text style={styles.buttonSubtext}>
              Permanently remove all entries
            </Text>
          </Card>

          {/* Crisis Resources Section */}
          <Card style={styles.crisisCard}>
            <Text style={styles.crisisTitle}>If you're in danger, call emergency services</Text>
            <Text style={styles.crisisText}>
              Help is available 24/7. You're not alone.
            </Text>
            
            <View style={styles.crisisButtons}>
              <Button 
                title="Call 911" 
                onPress={handleCall911}
                variant="danger"
                style={styles.emergencyButton}
              />
              
              <Button 
                title="988 Lifeline" 
                onPress={handle988Lifeline}
                style={styles.lifelineButton}
              />
            </View>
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
  sectionCard: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 20,
    color: '#333',
  },
  sectionButton: {
    marginBottom: 8,
  },
  buttonSubtext: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    paddingLeft: 4,
  },
  crisisCard: {
    marginBottom: 24,
    backgroundColor: '#FFF3CD',
    borderWidth: 2,
    borderColor: '#FFC107',
  },
  crisisTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#856404',
    textAlign: 'center',
    marginBottom: 12,
  },
  crisisText: {
    fontSize: 16,
    color: '#856404',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  crisisButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  emergencyButton: {
    flex: 1,
    marginRight: 8,
  },
  lifelineButton: {
    flex: 1,
    marginLeft: 8,
  },
});
