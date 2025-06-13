import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { useUser, UserProfile } from '@/contexts/UserContext';
import { X, User, Target, Activity } from 'lucide-react-native';

interface ProfileSetupModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function ProfileSetupModal({ visible, onClose }: ProfileSetupModalProps) {
  const { theme } = useTheme();
  const { updateProfile } = useUser();
  
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    weight: '',
    height: '',
    fitnessGoal: 'general_fitness' as UserProfile['fitnessGoal'],
    activityLevel: 'beginner' as UserProfile['activityLevel'],
    weeklyGoal: '3',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const styles = createStyles(theme);

  const fitnessGoals = [
    { id: 'weight_loss', label: 'Weight Loss', icon: Target },
    { id: 'muscle_gain', label: 'Muscle Gain', icon: Activity },
    { id: 'general_fitness', label: 'General Fitness', icon: User },
  ];

  const activityLevels = [
    { id: 'beginner', label: 'Beginner', description: 'New to fitness' },
    { id: 'intermediate', label: 'Intermediate', description: 'Some experience' },
    { id: 'advanced', label: 'Advanced', description: 'Very experienced' },
  ];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    const age = parseInt(formData.age);
    if (!formData.age || age < 13 || age > 120) {
      newErrors.age = 'Please enter a valid age (13-120)';
    }

    const weight = parseFloat(formData.weight);
    if (!formData.weight || weight < 30 || weight > 300) {
      newErrors.weight = 'Please enter a valid weight (30-300 kg)';
    }

    const height = parseFloat(formData.height);
    if (!formData.height || height < 100 || height > 250) {
      newErrors.height = 'Please enter a valid height (100-250 cm)';
    }

    const weeklyGoal = parseInt(formData.weeklyGoal);
    if (!formData.weeklyGoal || weeklyGoal < 1 || weeklyGoal > 7) {
      newErrors.weeklyGoal = 'Please enter 1-7 workouts per week';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const profile: UserProfile = {
        name: formData.name.trim(),
        age: parseInt(formData.age),
        weight: parseFloat(formData.weight),
        height: parseFloat(formData.height),
        fitnessGoal: formData.fitnessGoal,
        activityLevel: formData.activityLevel,
        weeklyGoal: parseInt(formData.weeklyGoal),
      };

      await updateProfile(profile);
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to save profile. Please try again.');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Complete Your Profile</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <X size={24} color={theme.text} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Basic Info */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Basic Information</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Name</Text>
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                placeholder="Enter your name"
                placeholderTextColor={theme.textSecondary}
              />
              {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Age</Text>
                <TextInput
                  style={[styles.input, errors.age && styles.inputError]}
                  value={formData.age}
                  onChangeText={(text) => setFormData({ ...formData, age: text })}
                  placeholder="25"
                  placeholderTextColor={theme.textSecondary}
                  keyboardType="numeric"
                />
                {errors.age && <Text style={styles.errorText}>{errors.age}</Text>}
              </View>

              <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.label}>Weight (kg)</Text>
                <TextInput
                  style={[styles.input, errors.weight && styles.inputError]}
                  value={formData.weight}
                  onChangeText={(text) => setFormData({ ...formData, weight: text })}
                  placeholder="70"
                  placeholderTextColor={theme.textSecondary}
                  keyboardType="numeric"
                />
                {errors.weight && <Text style={styles.errorText}>{errors.weight}</Text>}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Height (cm)</Text>
              <TextInput
                style={[styles.input, errors.height && styles.inputError]}
                value={formData.height}
                onChangeText={(text) => setFormData({ ...formData, height: text })}
                placeholder="175"
                placeholderTextColor={theme.textSecondary}
                keyboardType="numeric"
              />
              {errors.height && <Text style={styles.errorText}>{errors.height}</Text>}
            </View>
          </View>

          {/* Fitness Goal */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Fitness Goal</Text>
            {fitnessGoals.map((goal) => {
              const IconComponent = goal.icon;
              return (
                <TouchableOpacity
                  key={goal.id}
                  style={[
                    styles.optionCard,
                    formData.fitnessGoal === goal.id && styles.optionCardSelected,
                  ]}
                  onPress={() => setFormData({ ...formData, fitnessGoal: goal.id as UserProfile['fitnessGoal'] })}
                >
                  <IconComponent
                    size={24}
                    color={formData.fitnessGoal === goal.id ? theme.primary : theme.textSecondary}
                  />
                  <Text
                    style={[
                      styles.optionText,
                      formData.fitnessGoal === goal.id && styles.optionTextSelected,
                    ]}
                  >
                    {goal.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Activity Level */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Activity Level</Text>
            {activityLevels.map((level) => (
              <TouchableOpacity
                key={level.id}
                style={[
                  styles.optionCard,
                  formData.activityLevel === level.id && styles.optionCardSelected,
                ]}
                onPress={() => setFormData({ ...formData, activityLevel: level.id as UserProfile['activityLevel'] })}
              >
                <View style={styles.optionContent}>
                  <Text
                    style={[
                      styles.optionText,
                      formData.activityLevel === level.id && styles.optionTextSelected,
                    ]}
                  >
                    {level.label}
                  </Text>
                  <Text
                    style={[
                      styles.optionDescription,
                      formData.activityLevel === level.id && styles.optionDescriptionSelected,
                    ]}
                  >
                    {level.description}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Weekly Goal */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Weekly Goal</Text>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Workouts per week</Text>
              <TextInput
                style={[styles.input, errors.weeklyGoal && styles.inputError]}
                value={formData.weeklyGoal}
                onChangeText={(text) => setFormData({ ...formData, weeklyGoal: text })}
                placeholder="3"
                placeholderTextColor={theme.textSecondary}
                keyboardType="numeric"
              />
              {errors.weeklyGoal && <Text style={styles.errorText}>{errors.weeklyGoal}</Text>}
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Save Profile</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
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
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    title: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    closeButton: {
      padding: 8,
    },
    content: {
      flex: 1,
      paddingHorizontal: 20,
    },
    section: {
      marginVertical: 16,
    },
    sectionTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 12,
    },
    inputGroup: {
      marginBottom: 16,
    },
    label: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 8,
    },
    input: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 8,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.text,
    },
    inputError: {
      borderColor: theme.error,
    },
    errorText: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.error,
      marginTop: 4,
    },
    row: {
      flexDirection: 'row',
    },
    optionCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 16,
      marginBottom: 8,
      flexDirection: 'row',
      alignItems: 'center',
    },
    optionCardSelected: {
      borderColor: theme.primary,
      backgroundColor: `${theme.primary}10`,
    },
    optionContent: {
      marginLeft: 12,
      flex: 1,
    },
    optionText: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    optionTextSelected: {
      color: theme.primary,
    },
    optionDescription: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginTop: 2,
    },
    optionDescriptionSelected: {
      color: theme.primary,
    },
    footer: {
      padding: 20,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    saveButton: {
      backgroundColor: theme.primary,
      borderRadius: 12,
      paddingVertical: 16,
      alignItems: 'center',
    },
    saveButtonText: {
      fontSize: 16,
      fontFamily: 'Inter-Bold',
      color: 'white',
    },
  });
}