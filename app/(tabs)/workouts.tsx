import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { useUser } from '@/contexts/UserContext';
import { Clock, Flame, Target, Play, Star, Filter, Users } from 'lucide-react-native';
import WorkoutTimer from '@/components/WorkoutTimer';
import ErrorBoundary from '@/components/ErrorBoundary';

const workoutCategories = [
  { id: 'all', name: 'All', color: '#3B82F6' },
  { id: 'strength', name: 'Strength', color: '#EF4444' },
  { id: 'cardio', name: 'Cardio', color: '#10B981' },
  { id: 'flexibility', name: 'Flexibility', color: '#8B5CF6' },
  { id: 'hiit', name: 'HIIT', color: '#F59E0B' },
];

const workoutPlans = [
  {
    id: '1',
    title: 'Full Body Strength',
    category: 'strength',
    difficulty: 'Intermediate',
    duration: 45,
    calories: 350,
    rating: 4.8,
    image: 'https://images.pexels.com/photos/1552252/pexels-photo-1552252.jpeg?auto=compress&cs=tinysrgb&w=400',
    description: 'Complete full-body workout targeting all major muscle groups',
    goal: 'muscle_gain',
    exercises: [
      {
        name: 'Push-ups',
        duration: 60,
        instructions: [
          'Start in plank position with hands shoulder-width apart',
          'Lower your body until chest nearly touches the floor',
          'Push back up to starting position',
          'Keep your core tight throughout the movement'
        ],
        restTime: 30
      },
      {
        name: 'Squats',
        duration: 60,
        instructions: [
          'Stand with feet shoulder-width apart',
          'Lower your body as if sitting back into a chair',
          'Keep your chest up and knees behind toes',
          'Return to standing position'
        ],
        restTime: 30
      },
      {
        name: 'Plank',
        duration: 45,
        instructions: [
          'Start in push-up position',
          'Lower to forearms, keeping body straight',
          'Hold position, engaging core muscles',
          'Breathe normally throughout'
        ],
        restTime: 30
      },
      {
        name: 'Lunges',
        duration: 60,
        instructions: [
          'Step forward with one leg',
          'Lower hips until both knees are at 90 degrees',
          'Push back to starting position',
          'Alternate legs'
        ]
      }
    ]
  },
  {
    id: '2',
    title: 'HIIT Cardio Blast',
    category: 'hiit',
    difficulty: 'Advanced',
    duration: 30,
    calories: 400,
    rating: 4.9,
    image: 'https://images.pexels.com/photos/4761792/pexels-photo-4761792.jpeg?auto=compress&cs=tinysrgb&w=400',
    description: 'High-intensity interval training for maximum calorie burn',
    goal: 'weight_loss',
    exercises: [
      {
        name: 'Jumping Jacks',
        duration: 45,
        instructions: [
          'Start with feet together, arms at sides',
          'Jump feet apart while raising arms overhead',
          'Jump back to starting position',
          'Maintain steady rhythm'
        ],
        restTime: 15
      },
      {
        name: 'Burpees',
        duration: 45,
        instructions: [
          'Start standing, then squat down',
          'Place hands on floor and jump feet back',
          'Do a push-up, then jump feet forward',
          'Jump up with arms overhead'
        ],
        restTime: 15
      },
      {
        name: 'Mountain Climbers',
        duration: 45,
        instructions: [
          'Start in plank position',
          'Bring one knee toward chest',
          'Quickly switch legs',
          'Keep core engaged throughout'
        ],
        restTime: 15
      },
      {
        name: 'High Knees',
        duration: 45,
        instructions: [
          'Stand with feet hip-width apart',
          'Run in place lifting knees high',
          'Pump arms as you run',
          'Maintain quick pace'
        ]
      }
    ]
  },
  {
    id: '3',
    title: 'Morning Yoga Flow',
    category: 'flexibility',
    difficulty: 'Beginner',
    duration: 25,
    calories: 120,
    rating: 4.7,
    image: 'https://images.pexels.com/photos/3822164/pexels-photo-3822164.jpeg?auto=compress&cs=tinysrgb&w=400',
    description: 'Gentle yoga sequence to start your day with energy',
    goal: 'general_fitness',
    exercises: [
      {
        name: 'Cat-Cow Stretch',
        duration: 60,
        instructions: [
          'Start on hands and knees',
          'Arch your back and look up (Cow)',
          'Round your spine and tuck chin (Cat)',
          'Move slowly between positions'
        ],
        restTime: 10
      },
      {
        name: 'Downward Dog',
        duration: 60,
        instructions: [
          'Start on hands and knees',
          'Tuck toes and lift hips up',
          'Straighten legs and arms',
          'Hold the inverted V position'
        ],
        restTime: 10
      },
      {
        name: 'Child\'s Pose',
        duration: 45,
        instructions: [
          'Kneel on the floor',
          'Sit back on your heels',
          'Fold forward with arms extended',
          'Rest forehead on the ground'
        ],
        restTime: 10
      },
      {
        name: 'Warrior I',
        duration: 60,
        instructions: [
          'Step one foot forward into lunge',
          'Turn back foot out 45 degrees',
          'Raise arms overhead',
          'Hold, then switch sides'
        ]
      }
    ]
  }
];

export default function WorkoutsScreen() {
  const { theme } = useTheme();
  const { profile, addWorkoutSession } = useUser();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showTimer, setShowTimer] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState<typeof workoutPlans[0] | null>(null);

  const styles = createStyles(theme);

  const filteredWorkouts = workoutPlans.filter(workout => {
    if (selectedCategory !== 'all' && workout.category !== selectedCategory) {
      return false;
    }
    if (profile?.fitnessGoal && workout.goal !== profile.fitnessGoal && workout.goal !== 'general_fitness') {
      return false;
    }
    return true;
  });

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return theme.success;
      case 'Intermediate': return theme.warning;
      case 'Advanced': return theme.error;
      default: return theme.textSecondary;
    }
  };

  const handleStartWorkout = (workout: typeof workoutPlans[0]) => {
    setSelectedWorkout(workout);
    setShowTimer(true);
  };

  const handleWorkoutComplete = (duration: number) => {
    if (selectedWorkout) {
      const session = {
        workoutId: selectedWorkout.id,
        date: new Date().toISOString(),
        duration: Math.floor(duration / 60), // Convert to minutes
        exercisesCompleted: selectedWorkout.exercises.length,
        caloriesBurned: Math.floor((duration / 60) * (selectedWorkout.calories / selectedWorkout.duration)),
      };
      
      addWorkoutSession(session);
      setShowTimer(false);
      setSelectedWorkout(null);
      
      Alert.alert(
        'Workout Complete! 🎉',
        `Great job! You completed "${selectedWorkout.title}" and burned approximately ${session.caloriesBurned} calories.`,
        [{ text: 'OK' }]
      );
    }
  };

  return (
    <ErrorBoundary>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Workouts</Text>
          <TouchableOpacity style={styles.filterButton}>
            <Filter size={20} color={theme.text} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Categories */}
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.categoriesContainer}
            contentContainerStyle={styles.categoriesContent}
          >
            {workoutCategories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryButton,
                  {
                    backgroundColor: selectedCategory === category.id ? category.color : theme.surface,
                    borderColor: category.color,
                  },
                ]}
                onPress={() => setSelectedCategory(category.id)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    {
                      color: selectedCategory === category.id ? 'white' : theme.text,
                    },
                  ]}
                >
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Workout Plans */}
          <View style={styles.workoutsContainer}>
            {filteredWorkouts.map((workout) => (
              <TouchableOpacity 
                key={workout.id} 
                style={styles.workoutCard}
                onPress={() => handleStartWorkout(workout)}
              >
                <Image 
                  source={{ uri: workout.image }} 
                  style={styles.workoutImage}
                  resizeMode="cover"
                />
                <View style={styles.workoutOverlay}>
                  <View style={styles.workoutBadge}>
                    <Text style={[styles.difficultyText, { color: getDifficultyColor(workout.difficulty) }]}>
                      {workout.difficulty}
                    </Text>
                  </View>
                  <TouchableOpacity 
                    style={styles.playButton}
                    onPress={() => handleStartWorkout(workout)}
                  >
                    <Play size={24} color="white" fill="white" />
                  </TouchableOpacity>
                </View>
                
                <View style={styles.workoutInfo}>
                  <View style={styles.workoutHeader}>
                    <Text style={styles.workoutTitle}>{workout.title}</Text>
                    <View style={styles.ratingContainer}>
                      <Star size={12} color={theme.warning} fill={theme.warning} />
                      <Text style={styles.ratingText}>{workout.rating}</Text>
                    </View>
                  </View>
                  
                  <Text style={styles.workoutDescription}>{workout.description}</Text>
                  
                  <View style={styles.workoutStats}>
                    <View style={styles.statItem}>
                      <Clock size={14} color={theme.textSecondary} />
                      <Text style={styles.statText}>{workout.duration} min</Text>
                    </View>
                    <View style={styles.statItem}>
                      <Flame size={14} color={theme.textSecondary} />
                      <Text style={styles.statText}>{workout.calories} cal</Text>
                    </View>
                    <View style={styles.statItem}>
                      <Users size={14} color={theme.textSecondary} />
                      <Text style={styles.statText}>{workout.exercises.length} exercises</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Quick Workouts */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Workouts (5-15 min)</Text>
            <View style={styles.quickWorkoutsContainer}>
              <TouchableOpacity 
                style={styles.quickWorkoutCard}
                onPress={() => handleStartWorkout({
                  id: 'quick1',
                  title: '5-Min Morning Stretch',
                  category: 'flexibility',
                  difficulty: 'Beginner',
                  duration: 5,
                  calories: 25,
                  rating: 4.5,
                  image: '',
                  description: 'Quick morning stretch routine',
                  goal: 'general_fitness',
                  exercises: [
                    {
                      name: 'Neck Rolls',
                      duration: 30,
                      instructions: ['Slowly roll your head in circles', 'Change direction halfway through']
                    },
                    {
                      name: 'Shoulder Shrugs',
                      duration: 30,
                      instructions: ['Lift shoulders to ears', 'Hold for 2 seconds', 'Release slowly']
                    },
                    {
                      name: 'Arm Circles',
                      duration: 30,
                      instructions: ['Extend arms to sides', 'Make small circles', 'Gradually increase size']
                    },
                    {
                      name: 'Side Bends',
                      duration: 60,
                      instructions: ['Stand with feet hip-width apart', 'Reach one arm overhead', 'Bend to opposite side']
                    }
                  ]
                })}
              >
                <View style={styles.quickWorkoutIcon}>
                  <Clock size={24} color={theme.primary} />
                </View>
                <Text style={styles.quickWorkoutTitle}>Morning Stretch</Text>
                <Text style={styles.quickWorkoutDuration}>5 min</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.quickWorkoutCard}
                onPress={() => handleStartWorkout({
                  id: 'quick2',
                  title: '10-Min Abs Blast',
                  category: 'strength',
                  difficulty: 'Intermediate',
                  duration: 10,
                  calories: 80,
                  rating: 4.7,
                  image: '',
                  description: 'Quick core strengthening routine',
                  goal: 'muscle_gain',
                  exercises: [
                    {
                      name: 'Crunches',
                      duration: 45,
                      instructions: ['Lie on back, knees bent', 'Lift shoulders off ground', 'Focus on using abs'],
                      restTime: 15
                    },
                    {
                      name: 'Bicycle Crunches',
                      duration: 45,
                      instructions: ['Lie on back, hands behind head', 'Bring opposite elbow to knee', 'Alternate sides'],
                      restTime: 15
                    },
                    {
                      name: 'Russian Twists',
                      duration: 45,
                      instructions: ['Sit with knees bent, lean back slightly', 'Rotate torso side to side', 'Keep core engaged'],
                      restTime: 15
                    },
                    {
                      name: 'Plank Hold',
                      duration: 60,
                      instructions: ['Hold plank position', 'Keep body straight', 'Breathe normally']
                    }
                  ]
                })}
              >
                <View style={styles.quickWorkoutIcon}>
                  <Target size={24} color={theme.error} />
                </View>
                <Text style={styles.quickWorkoutTitle}>Abs Blast</Text>
                <Text style={styles.quickWorkoutDuration}>10 min</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.quickWorkoutCard}
                onPress={() => handleStartWorkout({
                  id: 'quick3',
                  title: '15-Min Cardio',
                  category: 'cardio',
                  difficulty: 'Intermediate',
                  duration: 15,
                  calories: 150,
                  rating: 4.8,
                  image: '',
                  description: 'Quick cardio boost',
                  goal: 'weight_loss',
                  exercises: [
                    {
                      name: 'Jumping Jacks',
                      duration: 60,
                      instructions: ['Jump feet apart, arms overhead', 'Jump back to start', 'Keep steady rhythm'],
                      restTime: 20
                    },
                    {
                      name: 'High Knees',
                      duration: 60,
                      instructions: ['Run in place', 'Lift knees high', 'Pump arms'],
                      restTime: 20
                    },
                    {
                      name: 'Butt Kicks',
                      duration: 60,
                      instructions: ['Run in place', 'Kick heels to glutes', 'Keep core tight'],
                      restTime: 20
                    },
                    {
                      name: 'Jump Squats',
                      duration: 45,
                      instructions: ['Squat down', 'Jump up explosively', 'Land softly']
                    }
                  ]
                })}
              >
                <View style={styles.quickWorkoutIcon}>
                  <Flame size={24} color={theme.warning} />
                </View>
                <Text style={styles.quickWorkoutTitle}>Quick Cardio</Text>
                <Text style={styles.quickWorkoutDuration}>15 min</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        {selectedWorkout && (
          <WorkoutTimer
            visible={showTimer}
            onClose={() => {
              setShowTimer(false);
              setSelectedWorkout(null);
            }}
            workout={selectedWorkout}
            onComplete={handleWorkoutComplete}
          />
        )}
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
    filterButton: {
      padding: 8,
      borderRadius: 20,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
    },
    categoriesContainer: {
      paddingLeft: 20,
      marginBottom: 20,
    },
    categoriesContent: {
      paddingRight: 20,
    },
    categoryButton: {
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 20,
      marginRight: 12,
      borderWidth: 1,
    },
    categoryText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
    },
    workoutsContainer: {
      paddingHorizontal: 20,
    },
    workoutCard: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      marginBottom: 20,
      shadowColor: theme.text,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 5,
      overflow: 'hidden',
    },
    workoutImage: {
      width: '100%',
      height: 200,
    },
    workoutOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 200,
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      padding: 16,
      flexDirection: 'row',
    },
    workoutBadge: {
      backgroundColor: 'rgba(0,0,0,0.6)',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
    },
    difficultyText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
    },
    playButton: {
      backgroundColor: 'rgba(0,0,0,0.6)',
      width: 50,
      height: 50,
      borderRadius: 25,
      justifyContent: 'center',
      alignItems: 'center',
    },
    workoutInfo: {
      padding: 16,
    },
    workoutHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    workoutTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      flex: 1,
    },
    ratingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    ratingText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 4,
    },
    workoutDescription: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginBottom: 12,
      lineHeight: 20,
    },
    workoutStats: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    statItem: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    statText: {
      fontSize: 12,
      fontFamily: 'Inter-Medium',
      color: theme.textSecondary,
      marginLeft: 4,
    },
    section: {
      paddingHorizontal: 20,
      marginTop: 32,
      marginBottom: 20,
    },
    sectionTitle: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 16,
    },
    quickWorkoutsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    quickWorkoutCard: {
      backgroundColor: theme.surface,
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      flex: 1,
      marginHorizontal: 4,
      shadowColor: theme.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    quickWorkoutIcon: {
      backgroundColor: `${theme.primary}20`,
      padding: 12,
      borderRadius: 20,
      marginBottom: 8,
    },
    quickWorkoutTitle: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      textAlign: 'center',
      marginBottom: 4,
    },
    quickWorkoutDuration: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
  });
}