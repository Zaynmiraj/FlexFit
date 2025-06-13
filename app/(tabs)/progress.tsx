import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { useTheme } from '@/contexts/ThemeContext';
import { useUser } from '@/contexts/UserContext';
import { Calendar, TrendingUp, Award, Target, Clock, Flame } from 'lucide-react-native';

const { width } = Dimensions.get('window');

const chartConfig = {
  backgroundGradientFrom: '#ffffff',
  backgroundGradientTo: '#ffffff',
  color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
  strokeWidth: 3,
  barPercentage: 0.7,
  useShadowColorFromDataset: false,
};

export default function ProgressScreen() {
  const { theme } = useTheme();
  const { progress, profile } = useUser();
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('week');

  const styles = createStyles(theme);

  // Sample data for charts
  const weeklyData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        data: [30, 45, 0, 60, 35, 80, 25],
        color: (opacity = 1) => theme.primary,
        strokeWidth: 3,
      },
    ],
  };

  const caloriesData = {
    labels: ['W1', 'W2', 'W3', 'W4'],
    datasets: [
      {
        data: [1200, 1800, 1500, 2100],
      },
    ],
  };

  const achievements = [
    {
      id: '1',
      title: 'First Workout',
      description: 'Completed your first workout session',
      icon: 'star',
      earned: true,
      date: '2024-01-15',
    },
    {
      id: '2',
      title: 'Week Warrior',
      description: 'Completed 5 workouts in a week',
      icon: 'award',
      earned: true,
      date: '2024-01-22',
    },
    {
      id: '3',
      title: 'Consistency Champion',
      description: 'Maintained a 7-day streak',
      icon: 'target',
      earned: true,
      date: '2024-01-29',
    },
    {
      id: '4',
      title: 'Calorie Crusher',
      description: 'Burned 1000+ calories in a single workout',
      icon: 'flame',
      earned: false,
      date: null,
    },
  ];

  const getGoalProgress = () => {
    const weeklyGoal = profile?.weeklyGoal || 5;
    const currentWorkouts = progress.weeklyProgress.length;
    return Math.min((currentWorkouts / weeklyGoal) * 100, 100);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Your Progress</Text>
        <TouchableOpacity style={styles.calendarButton}>
          <Calendar size={24} color={theme.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {(['week', 'month', 'year'] as const).map((period) => (
            <TouchableOpacity
              key={period}
              style={[
                styles.periodButton,
                {
                  backgroundColor: selectedPeriod === period ? theme.primary : theme.surface,
                },
              ]}
              onPress={() => setSelectedPeriod(period)}
            >
              <Text
                style={[
                  styles.periodText,
                  {
                    color: selectedPeriod === period ? 'white' : theme.text,
                  },
                ]}
              >
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Stats Overview */}
        <View style={styles.statsOverview}>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Clock size={24} color={theme.primary} />
            </View>
            <Text style={styles.statValue}>{progress.totalDuration}</Text>
            <Text style={styles.statLabel}>Total Minutes</Text>
            <Text style={styles.statChange}>+12% this week</Text>
          </View>
          
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Flame size={24} color={theme.error} />
            </View>
            <Text style={styles.statValue}>{progress.totalCalories}</Text>
            <Text style={styles.statLabel}>Calories Burned</Text>
            <Text style={styles.statChange}>+8% this week</Text>
          </View>
        </View>

        <View style={styles.statsOverview}>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Target size={24} color={theme.success} />
            </View>
            <Text style={styles.statValue}>{progress.totalWorkouts}</Text>
            <Text style={styles.statLabel}>Workouts Done</Text>
            <Text style={styles.statChange}>+25% this week</Text>
          </View>
          
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <TrendingUp size={24} color={theme.warning} />
            </View>
            <Text style={styles.statValue}>7</Text>
            <Text style={styles.statLabel}>Current Streak</Text>
            <Text style={styles.statChange}>Personal best!</Text>
          </View>
        </View>

        {/* Goal Progress */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Weekly Goal Progress</Text>
          <View style={styles.goalCard}>
            <View style={styles.goalHeader}>
              <Text style={styles.goalTitle}>
                {progress.weeklyProgress.length}/{profile?.weeklyGoal || 5} Workouts
              </Text>
              <Text style={styles.goalPercentage}>
                {Math.round(getGoalProgress())}%
              </Text>
            </View>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${getGoalProgress()}%` }
                ]} 
              />
            </View>
            <Text style={styles.goalSubtext}>
              {getGoalProgress() === 100 
                ? "🎉 Goal achieved! Great work!" 
                : `${(profile?.weeklyGoal || 5) - progress.weeklyProgress.length} more workouts to reach your goal`
              }
            </Text>
          </View>
        </View>

        {/* Workout Frequency Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Workout Frequency</Text>
          <View style={styles.chartCard}>
            <LineChart
              data={weeklyData}
              width={width - 80}
              height={200}
              chartConfig={{
                ...chartConfig,
                backgroundGradientFrom: theme.surface,
                backgroundGradientTo: theme.surface,
                color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
              }}
              bezier
              style={styles.chart}
            />
          </View>
        </View>

        {/* Calories Burned Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Monthly Calories</Text>
          <View style={styles.chartCard}>
            <BarChart
              data={caloriesData}
              width={width - 80}
              height={200}
              chartConfig={{
                ...chartConfig,
                backgroundGradientFrom: theme.surface,
                backgroundGradientTo: theme.surface,
                color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
              }}
              style={styles.chart}
            />
          </View>
        </View>

        {/* Achievements */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          {achievements.map((achievement) => (
            <View 
              key={achievement.id} 
              style={[
                styles.achievementCard,
                { opacity: achievement.earned ? 1 : 0.6 }
              ]}
            >
              <View style={[
                styles.achievementIcon,
                { 
                  backgroundColor: achievement.earned 
                    ? theme.primary 
                    : theme.border 
                }
              ]}>
                <Award 
                  size={20} 
                  color={achievement.earned ? 'white' : theme.textSecondary} 
                />
              </View>
              <View style={styles.achievementInfo}>
                <Text style={styles.achievementTitle}>
                  {achievement.title}
                </Text>
                <Text style={styles.achievementDescription}>
                  {achievement.description}
                </Text>
                {achievement.earned && achievement.date && (
                  <Text style={styles.achievementDate}>
                    Earned on {new Date(achievement.date).toLocaleDateString()}
                  </Text>
                )}
              </View>
              {achievement.earned && (
                <View style={styles.achievementBadge}>
                  <Text style={styles.achievementBadgeText}>✓</Text>
                </View>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(theme: any) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 20,
    },
    title: {
      fontSize: 28,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    calendarButton: {
      padding: 8,
      borderRadius: 20,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
    },
    periodSelector: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      marginBottom: 20,
    },
    periodButton: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 12,
      marginHorizontal: 4,
      alignItems: 'center',
    },
    periodText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
    },
    statsOverview: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      marginBottom: 16,
    },
    statCard: {
      flex: 1,
      backgroundColor: theme.surface,
      padding: 16,
      borderRadius: 16,
      marginHorizontal: 4,
      alignItems: 'center',
      shadowColor: theme.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    statIcon: {
      backgroundColor: `${theme.primary}20`,
      padding: 8,
      borderRadius: 12,
      marginBottom: 8,
    },
    statValue: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 4,
    },
    statLabel: {
      fontSize: 12,
      fontFamily: 'Inter-Medium',
      color: theme.textSecondary,
      marginBottom: 4,
      textAlign: 'center',
    },
    statChange: {
      fontSize: 10,
      fontFamily: 'Inter-Regular',
      color: theme.success,
    },
    section: {
      paddingHorizontal: 20,
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 16,
    },
    goalCard: {
      backgroundColor: theme.surface,
      padding: 20,
      borderRadius: 16,
      shadowColor: theme.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    goalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    goalTitle: {
      fontSize: 18,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    goalPercentage: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.primary,
    },
    progressBar: {
      height: 8,
      backgroundColor: theme.border,
      borderRadius: 4,
      marginBottom: 12,
    },
    progressFill: {
      height: '100%',
      backgroundColor: theme.primary,
      borderRadius: 4,
    },
    goalSubtext: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    chartCard: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      paddingVertical: 16,
      alignItems: 'center',
      shadowColor: theme.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    chart: {
      borderRadius: 16,
    },
    achievementCard: {
      backgroundColor: theme.surface,
      padding: 16,
      borderRadius: 12,
      marginBottom: 12,
      flexDirection: 'row',
      alignItems: 'center',
      shadowColor: theme.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    achievementIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    achievementInfo: {
      flex: 1,
    },
    achievementTitle: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 4,
    },
    achievementDescription: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginBottom: 2,
    },
    achievementDate: {
      fontSize: 10,
      fontFamily: 'Inter-Regular',
      color: theme.success,
    },
    achievementBadge: {
      backgroundColor: theme.success,
      width: 24,
      height: 24,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    achievementBadgeText: {
      fontSize: 12,
      fontFamily: 'Inter-Bold',
      color: 'white',
    },
  });
}