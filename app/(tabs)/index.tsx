import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { useUser } from '@/contexts/UserContext';
import { Calendar, Clock, Flame, Target, Play, Award, Droplets, Apple, TrendingUp } from 'lucide-react-native';
import ProfileSetupModal from '@/components/ProfileSetupModal';
import ErrorBoundary from '@/components/ErrorBoundary';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const { theme } = useTheme();
  const { profile, progress, nutrition, isProfileComplete } = useUser();
  const [showProfileSetup, setShowProfileSetup] = useState(false);

  const todaysChallenge = {
    title: "20-Minute HIIT",
    description: "High-intensity interval training",
    duration: 20,
    calories: 180,
  };

  const quickWorkouts = [
    { id: '1', name: 'Morning Stretch', duration: 10, calories: 50 },
    { id: '2', name: 'Abs Blast', duration: 15, calories: 80 },
    { id: '3', name: 'Cardio Burst', duration: 25, calories: 200 },
  ];

  const styles = createStyles(theme);

  const handleStartWorkout = (workoutId: string) => {
    // Navigation to workout would happen here
  };

  const handleCompleteSetup = () => {
    setShowProfileSetup(true);
  };

  // Get today's nutrition data
  const getTodaysNutrition = () => {
    const today = new Date().toDateString();
    const todaysFoods = nutrition.foodEntries.filter(
      entry => new Date(entry.timestamp).toDateString() === today
    );
    
    return todaysFoods.reduce(
      (total, entry) => ({
        calories: total.calories + (entry.calories * entry.quantity),
        protein: total.protein + (entry.protein * entry.quantity),
      }),
      { calories: 0, protein: 0 }
    );
  };

  const getTodaysWater = () => {
    const today = new Date().toDateString();
    return nutrition.waterEntries
      .filter(entry => new Date(entry.timestamp).toDateString() === today)
      .reduce((total, entry) => total + entry.amount, 0);
  };

  const todaysNutrition = getTodaysNutrition();
  const todaysWater = getTodaysWater();

  if (!isProfileComplete) {
    return (
      <ErrorBoundary>
        <SafeAreaView style={styles.container}>
          <LinearGradient
            colors={[theme.gradientStart, theme.gradientEnd]}
            style={styles.welcomeGradient}
          >
            <View style={styles.welcomeContent}>
              <Text style={styles.welcomeTitle}>Welcome to FitTracker!</Text>
              <Text style={styles.welcomeSubtitle}>
                Let's set up your profile to get personalized workout recommendations and nutrition goals
              </Text>
              <TouchableOpacity style={styles.setupButton} onPress={handleCompleteSetup}>
                <Text style={styles.setupButtonText}>Complete Setup</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
          
          <ProfileSetupModal
            visible={showProfileSetup}
            onClose={() => setShowProfileSetup(false)}
          />
        </SafeAreaView>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <SafeAreaView style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>Good Morning,</Text>
              <Text style={styles.name}>{profile?.name || 'Fitness Enthusiast'}!</Text>
            </View>
            <View style={styles.streakBadge}>
              <Award size={20} color={theme.warning} />
              <Text style={styles.streakText}>7 Day Streak</Text>
            </View>
          </View>

          {/* Today's Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Clock size={24} color={theme.primary} />
              <Text style={styles.statValue}>{progress.totalDuration}</Text>
              <Text style={styles.statLabel}>Minutes</Text>
            </View>
            <View style={styles.statCard}>
              <Flame size={24} color={theme.error} />
              <Text style={styles.statValue}>{progress.totalCalories}</Text>
              <Text style={styles.statLabel}>Calories</Text>
            </View>
            <View style={styles.statCard}>
              <Target size={24} color={theme.success} />
              <Text style={styles.statValue}>{progress.totalWorkouts}</Text>
              <Text style={styles.statLabel}>Workouts</Text>
            </View>
          </View>

          {/* Nutrition Overview */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Today's Nutrition</Text>
            <View style={styles.nutritionCard}>
              <View style={styles.nutritionRow}>
                <View style={styles.nutritionItem}>
                  <Apple size={20} color={theme.success} />
                  <View style={styles.nutritionInfo}>
                    <Text style={styles.nutritionValue}>
                      {Math.round(todaysNutrition.calories)}/{nutrition.goals.calories}
                    </Text>
                    <Text style={styles.nutritionLabel}>Calories</Text>
                  </View>
                </View>
                <View style={styles.nutritionItem}>
                  <Droplets size={20} color={theme.primary} />
                  <View style={styles.nutritionInfo}>
                    <Text style={styles.nutritionValue}>
                      {todaysWater}/{nutrition.goals.water}ml
                    </Text>
                    <Text style={styles.nutritionLabel}>Water</Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.progressBars}>
                <View style={styles.progressItem}>
                  <Text style={styles.progressLabel}>Calories</Text>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progressFill, 
                        { 
                          width: `${Math.min((todaysNutrition.calories / nutrition.goals.calories) * 100, 100)}%`,
                          backgroundColor: theme.success 
                        }
                      ]} 
                    />
                  </View>
                </View>
                <View style={styles.progressItem}>
                  <Text style={styles.progressLabel}>Water</Text>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progressFill, 
                        { 
                          width: `${Math.min((todaysWater / nutrition.goals.water) * 100, 100)}%`,
                          backgroundColor: theme.primary 
                        }
                      ]} 
                    />
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Today's Challenge */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Today's Challenge</Text>
            <LinearGradient
              colors={[theme.primary, theme.primaryDark]}
              style={styles.challengeCard}
            >
              <View style={styles.challengeContent}>
                <View style={styles.challengeInfo}>
                  <Text style={styles.challengeTitle}>{todaysChallenge.title}</Text>
                  <Text style={styles.challengeDescription}>{todaysChallenge.description}</Text>
                  <View style={styles.challengeStats}>
                    <View style={styles.challengeStat}>
                      <Clock size={16} color="rgba(255,255,255,0.8)" />
                      <Text style={styles.challengeStatText}>{todaysChallenge.duration} min</Text>
                    </View>
                    <View style={styles.challengeStat}>
                      <Flame size={16} color="rgba(255,255,255,0.8)" />
                      <Text style={styles.challengeStatText}>{todaysChallenge.calories} cal</Text>
                    </View>
                  </View>
                </View>
                <TouchableOpacity 
                  style={styles.challengeButton}
                  onPress={() => handleStartWorkout('challenge')}
                >
                  <Play size={24} color="white" />
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>

          {/* Quick Workouts */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Workouts</Text>
            {quickWorkouts.map((workout) => (
              <TouchableOpacity 
                key={workout.id} 
                style={styles.workoutCard}
                onPress={() => handleStartWorkout(workout.id)}
              >
                <View style={styles.workoutInfo}>
                  <Text style={styles.workoutName}>{workout.name}</Text>
                  <View style={styles.workoutStats}>
                    <Text style={styles.workoutStat}>{workout.duration} min</Text>
                    <Text style={styles.workoutStat}>•</Text>
                    <Text style={styles.workoutStat}>{workout.calories} cal</Text>
                  </View>
                </View>
                <View style={styles.workoutAction}>
                  <Play size={20} color={theme.primary} />
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Weekly Progress */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>This Week</Text>
            <View style={styles.progressCard}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressTitle}>Weekly Goal</Text>
                <Text style={styles.progressValue}>
                  {progress.weeklyProgress.length}/{profile?.weeklyGoal || 5} workouts
                </Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[
                  styles.progressFill, 
                  { width: `${Math.min((progress.weeklyProgress.length / (profile?.weeklyGoal || 5)) * 100, 100)}%` }
                ]} />
              </View>
              <Text style={styles.progressSubtext}>
                {progress.weeklyProgress.length >= (profile?.weeklyGoal || 5)
                  ? "🎉 Weekly goal achieved! Great work!"
                  : `${(profile?.weeklyGoal || 5) - progress.weeklyProgress.length} more workouts to reach your goal`
                }
              </Text>
            </View>
          </View>

          {/* Health Insights */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Health Insights</Text>
            <View style={styles.insightsContainer}>
              <View style={styles.insightCard}>
                <TrendingUp size={24} color={theme.success} />
                <Text style={styles.insightTitle}>Great Progress!</Text>
                <Text style={styles.insightText}>
                  You've burned {progress.totalCalories} calories this week
                </Text>
              </View>
              
              <View style={styles.insightCard}>
                <Droplets size={24} color={theme.primary} />
                <Text style={styles.insightTitle}>Stay Hydrated</Text>
                <Text style={styles.insightText}>
                  {todaysWater >= nutrition.goals.water 
                    ? "Perfect hydration today!" 
                    : `Drink ${nutrition.goals.water - todaysWater}ml more water`
                  }
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </ErrorBoundary>
  );
}

function createStyles(theme: any) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    welcomeGradient: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      margin: 20,
      borderRadius: 20,
    },
    welcomeContent: {
      alignItems: 'center',
      paddingHorizontal: 40,
    },
    welcomeTitle: {
      fontSize: 28,
      fontFamily: 'Inter-Bold',
      color: 'white',
      textAlign: 'center',
      marginBottom: 12,
    },
    welcomeSubtitle: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: 'rgba(255,255,255,0.9)',
      textAlign: 'center',
      marginBottom: 32,
      lineHeight: 24,
    },
    setupButton: {
      backgroundColor: 'rgba(255,255,255,0.2)',
      paddingHorizontal: 32,
      paddingVertical: 16,
      borderRadius: 25,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.3)',
    },
    setupButtonText: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: 'white',
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 20,
    },
    greeting: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    name: {
      fontSize: 24,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    streakBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 20,
      shadowColor: theme.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    streakText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 4,
    },
    statsContainer: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      marginBottom: 20,
    },
    statCard: {
      flex: 1,
      backgroundColor: theme.surface,
      padding: 20,
      borderRadius: 16,
      marginHorizontal: 4,
      alignItems: 'center',
      shadowColor: theme.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    statValue: {
      fontSize: 24,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginTop: 8,
    },
    statLabel: {
      fontSize: 12,
      fontFamily: 'Inter-Medium',
      color: theme.textSecondary,
      marginTop: 4,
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
    nutritionCard: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      padding: 20,
      shadowColor: theme.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    nutritionRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    nutritionItem: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    nutritionInfo: {
      marginLeft: 12,
    },
    nutritionValue: {
      fontSize: 16,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    nutritionLabel: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    progressBars: {
      gap: 12,
    },
    progressItem: {
      gap: 4,
    },
    progressLabel: {
      fontSize: 12,
      fontFamily: 'Inter-Medium',
      color: theme.textSecondary,
    },
    progressBar: {
      height: 6,
      backgroundColor: theme.border,
      borderRadius: 3,
    },
    progressFill: {
      height: '100%',
      backgroundColor: theme.primary,
      borderRadius: 3,
    },
    challengeCard: {
      borderRadius: 20,
      padding: 20,
      shadowColor: theme.text,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 5,
    },
    challengeContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    challengeInfo: {
      flex: 1,
    },
    challengeTitle: {
      fontSize: 22,
      fontFamily: 'Inter-Bold',
      color: 'white',
      marginBottom: 4,
    },
    challengeDescription: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: 'rgba(255,255,255,0.8)',
      marginBottom: 12,
    },
    challengeStats: {
      flexDirection: 'row',
    },
    challengeStat: {
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: 16,
    },
    challengeStatText: {
      fontSize: 12,
      fontFamily: 'Inter-Medium',
      color: 'rgba(255,255,255,0.8)',
      marginLeft: 4,
    },
    challengeButton: {
      backgroundColor: 'rgba(255,255,255,0.2)',
      width: 50,
      height: 50,
      borderRadius: 25,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.3)',
    },
    workoutCard: {
      backgroundColor: theme.surface,
      padding: 16,
      borderRadius: 12,
      marginBottom: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      shadowColor: theme.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    workoutInfo: {
      flex: 1,
    },
    workoutName: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 4,
    },
    workoutStats: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    workoutStat: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginRight: 8,
    },
    workoutAction: {
      backgroundColor: theme.surface,
      padding: 8,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: theme.border,
    },
    progressCard: {
      backgroundColor: theme.surface,
      padding: 20,
      borderRadius: 16,
      shadowColor: theme.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    progressHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    progressTitle: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    progressValue: {
      fontSize: 16,
      fontFamily: 'Inter-Bold',
      color: theme.primary,
    },
    progressSubtext: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginTop: 8,
    },
    insightsContainer: {
      gap: 12,
    },
    insightCard: {
      backgroundColor: theme.surface,
      padding: 16,
      borderRadius: 12,
      flexDirection: 'row',
      alignItems: 'center',
      shadowColor: theme.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    insightTitle: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 12,
      marginBottom: 2,
    },
    insightText: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginLeft: 12,
      flex: 1,
    },
  });
}