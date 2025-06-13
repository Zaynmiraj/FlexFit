import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { useUser } from '@/contexts/UserContext';
import { 
  Apple, 
  Coffee, 
  Droplets, 
  Plus, 
  Target, 
  Clock,
  Utensils,
  Zap,
  Heart,
  Minus
} from 'lucide-react-native';
import ErrorBoundary from '@/components/ErrorBoundary';

const foodDatabase = [
  // Breakfast
  { id: '1', name: 'Oatmeal (1 cup)', category: 'breakfast', calories: 150, protein: 5, carbs: 27, fat: 3 },
  { id: '2', name: 'Greek Yogurt (1 cup)', category: 'breakfast', calories: 130, protein: 23, carbs: 9, fat: 0 },
  { id: '3', name: 'Banana (medium)', category: 'breakfast', calories: 105, protein: 1, carbs: 27, fat: 0 },
  { id: '4', name: 'Eggs (2 large)', category: 'breakfast', calories: 140, protein: 12, carbs: 1, fat: 10 },
  { id: '5', name: 'Whole Wheat Toast (2 slices)', category: 'breakfast', calories: 160, protein: 8, carbs: 28, fat: 2 },
  
  // Lunch
  { id: '6', name: 'Grilled Chicken Breast (100g)', category: 'lunch', calories: 165, protein: 31, carbs: 0, fat: 4 },
  { id: '7', name: 'Brown Rice (1 cup)', category: 'lunch', calories: 220, protein: 5, carbs: 45, fat: 2 },
  { id: '8', name: 'Mixed Vegetables (1 cup)', category: 'lunch', calories: 50, protein: 2, carbs: 10, fat: 0 },
  { id: '9', name: 'Quinoa Salad (1 cup)', category: 'lunch', calories: 180, protein: 6, carbs: 32, fat: 4 },
  { id: '10', name: 'Tuna Sandwich', category: 'lunch', calories: 280, protein: 25, carbs: 30, fat: 8 },
  
  // Dinner
  { id: '11', name: 'Salmon Fillet (150g)', category: 'dinner', calories: 280, protein: 39, carbs: 0, fat: 12 },
  { id: '12', name: 'Sweet Potato (medium)', category: 'dinner', calories: 112, protein: 2, carbs: 26, fat: 0 },
  { id: '13', name: 'Broccoli (1 cup)', category: 'dinner', calories: 25, protein: 3, carbs: 5, fat: 0 },
  { id: '14', name: 'Pasta with Marinara (1 cup)', category: 'dinner', calories: 220, protein: 8, carbs: 44, fat: 2 },
  { id: '15', name: 'Lean Beef (100g)', category: 'dinner', calories: 250, protein: 26, carbs: 0, fat: 15 },
  
  // Snacks
  { id: '16', name: 'Apple (medium)', category: 'snack', calories: 80, protein: 0, carbs: 21, fat: 0 },
  { id: '17', name: 'Almonds (30g)', category: 'snack', calories: 170, protein: 6, carbs: 6, fat: 15 },
  { id: '18', name: 'Protein Bar', category: 'snack', calories: 200, protein: 20, carbs: 15, fat: 8 },
  { id: '19', name: 'Cottage Cheese (1/2 cup)', category: 'snack', calories: 110, protein: 14, carbs: 5, fat: 5 },
  { id: '20', name: 'Trail Mix (30g)', category: 'snack', calories: 140, protein: 4, carbs: 13, fat: 9 },
];

export default function NutritionScreen() {
  const { theme } = useTheme();
  const { profile, nutrition, addFoodEntry, addWaterEntry, updateNutritionGoals } = useUser();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [waterAmount, setWaterAmount] = useState('250');
  const [showGoalsModal, setShowGoalsModal] = useState(false);

  const styles = createStyles(theme);

  const categories = [
    { id: 'all', name: 'All', icon: Utensils },
    { id: 'breakfast', name: 'Breakfast', icon: Coffee },
    { id: 'lunch', name: 'Lunch', icon: Utensils },
    { id: 'dinner', name: 'Dinner', icon: Utensils },
    { id: 'snack', name: 'Snacks', icon: Apple },
  ];

  const filteredFoods = foodDatabase.filter(food => {
    const matchesCategory = selectedCategory === 'all' || food.category === selectedCategory;
    const matchesSearch = food.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAddFood = (food: typeof foodDatabase[0]) => {
    addFoodEntry({
      foodId: food.id,
      name: food.name,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
      quantity: 1,
      timestamp: new Date().toISOString(),
    });
    Alert.alert('Added!', `${food.name} added to your diary`);
  };

  const handleAddWater = () => {
    const amount = parseInt(waterAmount);
    if (amount > 0) {
      addWaterEntry({
        amount,
        timestamp: new Date().toISOString(),
      });
      Alert.alert('Added!', `${amount}ml of water logged`);
    }
  };

  const getTodaysNutrition = () => {
    const today = new Date().toDateString();
    const todaysFoods = nutrition.foodEntries.filter(
      entry => new Date(entry.timestamp).toDateString() === today
    );
    
    return todaysFoods.reduce(
      (total, entry) => ({
        calories: total.calories + (entry.calories * entry.quantity),
        protein: total.protein + (entry.protein * entry.quantity),
        carbs: total.carbs + (entry.carbs * entry.quantity),
        fat: total.fat + (entry.fat * entry.quantity),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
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
  const waterGoal = nutrition.goals.water;
  const calorieGoal = nutrition.goals.calories;

  return (
    <ErrorBoundary>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Nutrition</Text>
          <TouchableOpacity 
            style={styles.goalsButton}
            onPress={() => setShowGoalsModal(true)}
          >
            <Target size={20} color={theme.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Daily Summary */}
          <View style={styles.summaryContainer}>
            <View style={styles.summaryCard}>
              <View style={styles.summaryHeader}>
                <Text style={styles.summaryTitle}>Today's Progress</Text>
                <Text style={styles.summaryDate}>{new Date().toLocaleDateString()}</Text>
              </View>
              
              <View style={styles.caloriesSection}>
                <View style={styles.caloriesInfo}>
                  <Text style={styles.caloriesConsumed}>{Math.round(todaysNutrition.calories)}</Text>
                  <Text style={styles.caloriesLabel}>/ {calorieGoal} calories</Text>
                </View>
                <View style={styles.caloriesProgress}>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progressFill, 
                        { width: `${Math.min((todaysNutrition.calories / calorieGoal) * 100, 100)}%` }
                      ]} 
                    />
                  </View>
                  <Text style={styles.remainingText}>
                    {Math.max(calorieGoal - todaysNutrition.calories, 0)} remaining
                  </Text>
                </View>
              </View>

              <View style={styles.macrosContainer}>
                <View style={styles.macroItem}>
                  <Text style={styles.macroValue}>{Math.round(todaysNutrition.protein)}g</Text>
                  <Text style={styles.macroLabel}>Protein</Text>
                </View>
                <View style={styles.macroItem}>
                  <Text style={styles.macroValue}>{Math.round(todaysNutrition.carbs)}g</Text>
                  <Text style={styles.macroLabel}>Carbs</Text>
                </View>
                <View style={styles.macroItem}>
                  <Text style={styles.macroValue}>{Math.round(todaysNutrition.fat)}g</Text>
                  <Text style={styles.macroLabel}>Fat</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Water Tracking */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Water Intake</Text>
            <View style={styles.waterCard}>
              <View style={styles.waterHeader}>
                <Droplets size={24} color={theme.primary} />
                <View style={styles.waterInfo}>
                  <Text style={styles.waterAmount}>{todaysWater}ml / {waterGoal}ml</Text>
                  <Text style={styles.waterLabel}>Daily Goal</Text>
                </View>
              </View>
              
              <View style={styles.waterProgress}>
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill, 
                      { 
                        width: `${Math.min((todaysWater / waterGoal) * 100, 100)}%`,
                        backgroundColor: theme.primary 
                      }
                    ]} 
                  />
                </View>
              </View>

              <View style={styles.waterControls}>
                <TextInput
                  style={styles.waterInput}
                  value={waterAmount}
                  onChangeText={setWaterAmount}
                  placeholder="250"
                  keyboardType="numeric"
                  placeholderTextColor={theme.textSecondary}
                />
                <Text style={styles.waterUnit}>ml</Text>
                <TouchableOpacity style={styles.addWaterButton} onPress={handleAddWater}>
                  <Plus size={20} color="white" />
                  <Text style={styles.addWaterText}>Add</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Food Search */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Add Food</Text>
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search foods..."
              placeholderTextColor={theme.textSecondary}
            />
          </View>

          {/* Categories */}
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.categoriesContainer}
            contentContainerStyle={styles.categoriesContent}
          >
            {categories.map((category) => {
              const IconComponent = category.icon;
              return (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.categoryButton,
                    {
                      backgroundColor: selectedCategory === category.id ? theme.primary : theme.surface,
                    },
                  ]}
                  onPress={() => setSelectedCategory(category.id)}
                >
                  <IconComponent 
                    size={20} 
                    color={selectedCategory === category.id ? 'white' : theme.text} 
                  />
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
              );
            })}
          </ScrollView>

          {/* Food List */}
          <View style={styles.foodContainer}>
            {filteredFoods.map((food) => (
              <View key={food.id} style={styles.foodCard}>
                <View style={styles.foodInfo}>
                  <Text style={styles.foodName}>{food.name}</Text>
                  <Text style={styles.foodCalories}>{food.calories} cal</Text>
                  <View style={styles.foodMacros}>
                    <Text style={styles.macroText}>P: {food.protein}g</Text>
                    <Text style={styles.macroText}>C: {food.carbs}g</Text>
                    <Text style={styles.macroText}>F: {food.fat}g</Text>
                  </View>
                </View>
                <TouchableOpacity 
                  style={styles.addFoodButton}
                  onPress={() => handleAddFood(food)}
                >
                  <Plus size={20} color={theme.primary} />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {/* Quick Add Buttons */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Add</Text>
            <View style={styles.quickAddContainer}>
              <TouchableOpacity 
                style={styles.quickAddButton}
                onPress={() => handleAddWater()}
              >
                <Droplets size={24} color={theme.primary} />
                <Text style={styles.quickAddText}>Water</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.quickAddButton}
                onPress={() => {
                  const apple = foodDatabase.find(f => f.name.includes('Apple'));
                  if (apple) handleAddFood(apple);
                }}
              >
                <Apple size={24} color={theme.success} />
                <Text style={styles.quickAddText}>Apple</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.quickAddButton}
                onPress={() => {
                  const protein = foodDatabase.find(f => f.name.includes('Protein Bar'));
                  if (protein) handleAddFood(protein);
                }}
              >
                <Zap size={24} color={theme.warning} />
                <Text style={styles.quickAddText}>Protein</Text>
              </TouchableOpacity>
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
    goalsButton: {
      padding: 8,
      borderRadius: 20,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
    },
    summaryContainer: {
      paddingHorizontal: 20,
      marginBottom: 20,
    },
    summaryCard: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      padding: 20,
      shadowColor: theme.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    summaryHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    summaryTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    summaryDate: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    caloriesSection: {
      marginBottom: 20,
    },
    caloriesInfo: {
      flexDirection: 'row',
      alignItems: 'baseline',
      marginBottom: 8,
    },
    caloriesConsumed: {
      fontSize: 32,
      fontFamily: 'Inter-Bold',
      color: theme.primary,
    },
    caloriesLabel: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginLeft: 8,
    },
    caloriesProgress: {
      marginBottom: 8,
    },
    progressBar: {
      height: 8,
      backgroundColor: theme.border,
      borderRadius: 4,
      marginBottom: 4,
    },
    progressFill: {
      height: '100%',
      backgroundColor: theme.primary,
      borderRadius: 4,
    },
    remainingText: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    macrosContainer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
    },
    macroItem: {
      alignItems: 'center',
    },
    macroValue: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    macroLabel: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginTop: 4,
    },
    section: {
      paddingHorizontal: 20,
      marginBottom: 20,
    },
    sectionTitle: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 12,
    },
    waterCard: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      padding: 20,
      shadowColor: theme.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    waterHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    waterInfo: {
      marginLeft: 12,
      flex: 1,
    },
    waterAmount: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    waterLabel: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    waterProgress: {
      marginBottom: 16,
    },
    waterControls: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    waterInput: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 8,
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.text,
      width: 80,
      textAlign: 'center',
    },
    waterUnit: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginLeft: 8,
      marginRight: 12,
    },
    addWaterButton: {
      backgroundColor: theme.primary,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 8,
    },
    addWaterText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: 'white',
      marginLeft: 4,
    },
    searchInput: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.text,
    },
    categoriesContainer: {
      paddingLeft: 20,
      marginBottom: 20,
    },
    categoriesContent: {
      paddingRight: 20,
    },
    categoryButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 20,
      marginRight: 12,
    },
    categoryText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 8,
    },
    foodContainer: {
      paddingHorizontal: 20,
    },
    foodCard: {
      backgroundColor: theme.surface,
      borderRadius: 12,
      padding: 16,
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
    foodInfo: {
      flex: 1,
    },
    foodName: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 4,
    },
    foodCalories: {
      fontSize: 14,
      fontFamily: 'Inter-Bold',
      color: theme.primary,
      marginBottom: 4,
    },
    foodMacros: {
      flexDirection: 'row',
    },
    macroText: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginRight: 12,
    },
    addFoodButton: {
      backgroundColor: theme.surface,
      padding: 8,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: theme.border,
    },
    quickAddContainer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
    },
    quickAddButton: {
      backgroundColor: theme.surface,
      alignItems: 'center',
      padding: 20,
      borderRadius: 16,
      flex: 1,
      marginHorizontal: 4,
      shadowColor: theme.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    quickAddText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginTop: 8,
    },
  });
}