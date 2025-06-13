import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserProfile {
  name: string;
  age: number;
  weight: number;
  height: number;
  fitnessGoal: 'weight_loss' | 'muscle_gain' | 'general_fitness';
  activityLevel: 'beginner' | 'intermediate' | 'advanced';
  weeklyGoal: number;
}

export interface WorkoutSession {
  id: string;
  workoutId: string;
  date: string;
  duration: number;
  exercisesCompleted: number;
  caloriesBurned: number;
}

export interface FoodEntry {
  id: string;
  foodId: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  quantity: number;
  timestamp: string;
}

export interface WaterEntry {
  id: string;
  amount: number;
  timestamp: string;
}

export interface NutritionGoals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  water: number;
}

export interface NutritionData {
  goals: NutritionGoals;
  foodEntries: FoodEntry[];
  waterEntries: WaterEntry[];
}

export interface UserProgress {
  totalWorkouts: number;
  totalDuration: number;
  totalCalories: number;
  weeklyProgress: WorkoutSession[];
  monthlyProgress: WorkoutSession[];
}

interface UserContextType {
  profile: UserProfile | null;
  progress: UserProgress;
  nutrition: NutritionData;
  updateProfile: (profile: UserProfile) => void;
  addWorkoutSession: (session: Omit<WorkoutSession, 'id'>) => void;
  addFoodEntry: (entry: Omit<FoodEntry, 'id'>) => void;
  addWaterEntry: (entry: Omit<WaterEntry, 'id'>) => void;
  updateNutritionGoals: (goals: NutritionGoals) => void;
  isProfileComplete: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const defaultProgress: UserProgress = {
  totalWorkouts: 0,
  totalDuration: 0,
  totalCalories: 0,
  weeklyProgress: [],
  monthlyProgress: [],
};

const defaultNutrition: NutritionData = {
  goals: {
    calories: 2000,
    protein: 150,
    carbs: 250,
    fat: 65,
    water: 2000,
  },
  foodEntries: [],
  waterEntries: [],
};

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [progress, setProgress] = useState<UserProgress>(defaultProgress);
  const [nutrition, setNutrition] = useState<NutritionData>(defaultNutrition);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const [savedProfile, savedProgress, savedNutrition] = await Promise.all([
        AsyncStorage.getItem('userProfile'),
        AsyncStorage.getItem('userProgress'),
        AsyncStorage.getItem('userNutrition'),
      ]);

      if (savedProfile) {
        setProfile(JSON.parse(savedProfile));
      }
      if (savedProgress) {
        setProgress(JSON.parse(savedProgress));
      }
      if (savedNutrition) {
        setNutrition(JSON.parse(savedNutrition));
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const updateProfile = async (newProfile: UserProfile) => {
    try {
      await AsyncStorage.setItem('userProfile', JSON.stringify(newProfile));
      setProfile(newProfile);
      
      // Update nutrition goals based on profile
      const bmr = calculateBMR(newProfile);
      const dailyCalories = calculateDailyCalories(bmr, newProfile.activityLevel, newProfile.fitnessGoal);
      
      const updatedGoals = {
        calories: Math.round(dailyCalories),
        protein: Math.round(newProfile.weight * 2.2), // 2.2g per kg
        carbs: Math.round(dailyCalories * 0.45 / 4), // 45% of calories
        fat: Math.round(dailyCalories * 0.25 / 9), // 25% of calories
        water: Math.round(newProfile.weight * 35), // 35ml per kg
      };
      
      const updatedNutrition = { ...nutrition, goals: updatedGoals };
      await AsyncStorage.setItem('userNutrition', JSON.stringify(updatedNutrition));
      setNutrition(updatedNutrition);
    } catch (error) {
      console.error('Error saving profile:', error);
    }
  };

  const calculateBMR = (profile: UserProfile) => {
    // Mifflin-St Jeor Equation (assuming average between male/female)
    return 10 * profile.weight + 6.25 * profile.height - 5 * profile.age + 5;
  };

  const calculateDailyCalories = (bmr: number, activityLevel: string, goal: string) => {
    let activityMultiplier = 1.2;
    switch (activityLevel) {
      case 'beginner': activityMultiplier = 1.375; break;
      case 'intermediate': activityMultiplier = 1.55; break;
      case 'advanced': activityMultiplier = 1.725; break;
    }
    
    let calories = bmr * activityMultiplier;
    
    switch (goal) {
      case 'weight_loss': calories *= 0.85; break;
      case 'muscle_gain': calories *= 1.15; break;
    }
    
    return calories;
  };

  const addWorkoutSession = async (session: Omit<WorkoutSession, 'id'>) => {
    const newSession: WorkoutSession = {
      ...session,
      id: Date.now().toString(),
    };

    const updatedProgress = {
      ...progress,
      totalWorkouts: progress.totalWorkouts + 1,
      totalDuration: progress.totalDuration + session.duration,
      totalCalories: progress.totalCalories + session.caloriesBurned,
      weeklyProgress: [newSession, ...progress.weeklyProgress].slice(0, 7),
      monthlyProgress: [newSession, ...progress.monthlyProgress].slice(0, 30),
    };

    try {
      await AsyncStorage.setItem('userProgress', JSON.stringify(updatedProgress));
      setProgress(updatedProgress);
    } catch (error) {
      console.error('Error saving workout session:', error);
    }
  };

  const addFoodEntry = async (entry: Omit<FoodEntry, 'id'>) => {
    const newEntry: FoodEntry = {
      ...entry,
      id: Date.now().toString(),
    };

    const updatedNutrition = {
      ...nutrition,
      foodEntries: [newEntry, ...nutrition.foodEntries],
    };

    try {
      await AsyncStorage.setItem('userNutrition', JSON.stringify(updatedNutrition));
      setNutrition(updatedNutrition);
    } catch (error) {
      console.error('Error saving food entry:', error);
    }
  };

  const addWaterEntry = async (entry: Omit<WaterEntry, 'id'>) => {
    const newEntry: WaterEntry = {
      ...entry,
      id: Date.now().toString(),
    };

    const updatedNutrition = {
      ...nutrition,
      waterEntries: [newEntry, ...nutrition.waterEntries],
    };

    try {
      await AsyncStorage.setItem('userNutrition', JSON.stringify(updatedNutrition));
      setNutrition(updatedNutrition);
    } catch (error) {
      console.error('Error saving water entry:', error);
    }
  };

  const updateNutritionGoals = async (goals: NutritionGoals) => {
    const updatedNutrition = { ...nutrition, goals };
    
    try {
      await AsyncStorage.setItem('userNutrition', JSON.stringify(updatedNutrition));
      setNutrition(updatedNutrition);
    } catch (error) {
      console.error('Error saving nutrition goals:', error);
    }
  };

  const isProfileComplete = profile !== null;

  return (
    <UserContext.Provider value={{
      profile,
      progress,
      nutrition,
      updateProfile,
      addWorkoutSession,
      addFoodEntry,
      addWaterEntry,
      updateNutritionGoals,
      isProfileComplete,
    }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}