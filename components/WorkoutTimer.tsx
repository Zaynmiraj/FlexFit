import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { Play, Pause, Square, RotateCcw, X } from 'lucide-react-native';

interface WorkoutTimerProps {
  visible: boolean;
  onClose: () => void;
  workout: {
    id: string;
    title: string;
    duration: number;
    exercises: Array<{
      name: string;
      duration: number;
      instructions: string[];
      restTime?: number;
    }>;
  };
  onComplete: (duration: number) => void;
}

export default function WorkoutTimer({ visible, onClose, workout, onComplete }: WorkoutTimerProps) {
  const { theme } = useTheme();
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isResting, setIsResting] = useState(false);
  const [totalElapsed, setTotalElapsed] = useState(0);
  const [phase, setPhase] = useState<'ready' | 'exercise' | 'rest' | 'complete'>('ready');

  const styles = createStyles(theme);
  const currentExercise = workout.exercises[currentExerciseIndex];

  useEffect(() => {
    if (visible) {
      resetTimer();
    }
  }, [visible]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          const newTime = prev - 1;
          setTotalElapsed(prev => prev + 1);
          
          if (newTime === 0) {
            if (phase === 'exercise') {
              // Exercise finished, start rest or move to next
              if (currentExercise.restTime && currentExerciseIndex < workout.exercises.length - 1) {
                setPhase('rest');
                setIsResting(true);
                return currentExercise.restTime;
              } else {
                moveToNextExercise();
                return 0;
              }
            } else if (phase === 'rest') {
              // Rest finished, move to next exercise
              moveToNextExercise();
              return 0;
            }
          }
          
          return newTime;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isRunning, timeRemaining, phase, currentExerciseIndex]);

  const resetTimer = () => {
    setCurrentExerciseIndex(0);
    setTimeRemaining(workout.exercises[0]?.duration || 0);
    setIsRunning(false);
    setIsResting(false);
    setTotalElapsed(0);
    setPhase('ready');
  };

  const startTimer = () => {
    if (phase === 'ready') {
      setPhase('exercise');
      setTimeRemaining(currentExercise.duration);
    }
    setIsRunning(true);
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const stopTimer = () => {
    setIsRunning(false);
    resetTimer();
  };

  const moveToNextExercise = () => {
    if (currentExerciseIndex < workout.exercises.length - 1) {
      const nextIndex = currentExerciseIndex + 1;
      setCurrentExerciseIndex(nextIndex);
      setTimeRemaining(workout.exercises[nextIndex].duration);
      setPhase('exercise');
      setIsResting(false);
    } else {
      // Workout complete
      setPhase('complete');
      setIsRunning(false);
      onComplete(totalElapsed);
    }
  };

  const skipExercise = () => {
    moveToNextExercise();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getPhaseText = () => {
    switch (phase) {
      case 'ready': return 'Ready to start?';
      case 'exercise': return 'Exercise Time';
      case 'rest': return 'Rest Time';
      case 'complete': return 'Workout Complete!';
      default: return '';
    }
  };

  const getPhaseColor = () => {
    switch (phase) {
      case 'exercise': return theme.primary;
      case 'rest': return theme.warning;
      case 'complete': return theme.success;
      default: return theme.text;
    }
  };

  if (phase === 'complete') {
    return (
      <Modal visible={visible} animationType="slide" presentationStyle="fullScreen">
        <SafeAreaView style={[styles.container, { backgroundColor: theme.success }]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose}>
              <X size={24} color="white" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.completeContainer}>
            <Text style={styles.completeTitle}>🎉 Workout Complete!</Text>
            <Text style={styles.completeSubtitle}>{workout.title}</Text>
            <Text style={styles.completeTime}>
              Total Time: {formatTime(totalElapsed)}
            </Text>
            <TouchableOpacity style={styles.doneButton} onPress={onClose}>
              <Text style={styles.doneButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen">
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.workoutTitle}>{workout.title}</Text>
          <TouchableOpacity onPress={onClose}>
            <X size={24} color={theme.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          {/* Progress */}
          <View style={styles.progressContainer}>
            <Text style={styles.progressText}>
              Exercise {currentExerciseIndex + 1} of {workout.exercises.length}
            </Text>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${((currentExerciseIndex + 1) / workout.exercises.length) * 100}%` }
                ]} 
              />
            </View>
          </View>

          {/* Current Exercise */}
          <View style={styles.exerciseContainer}>
            <Text style={[styles.phaseText, { color: getPhaseColor() }]}>
              {getPhaseText()}
            </Text>
            <Text style={styles.exerciseName}>
              {isResting ? 'Rest' : currentExercise?.name}
            </Text>
            
            {/* Timer */}
            <View style={styles.timerContainer}>
              <Text style={styles.timerText}>{formatTime(timeRemaining)}</Text>
            </View>

            {/* Instructions */}
            {!isResting && currentExercise && (
              <View style={styles.instructionsContainer}>
                <Text style={styles.instructionsTitle}>Instructions:</Text>
                {currentExercise.instructions.map((instruction, index) => (
                  <Text key={index} style={styles.instructionText}>
                    {index + 1}. {instruction}
                  </Text>
                ))}
              </View>
            )}
          </View>

          {/* Controls */}
          <View style={styles.controlsContainer}>
            <TouchableOpacity 
              style={[styles.controlButton, styles.secondaryButton]} 
              onPress={stopTimer}
            >
              <Square size={24} color={theme.text} />
              <Text style={styles.controlButtonText}>Stop</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.controlButton, styles.primaryButton]} 
              onPress={isRunning ? pauseTimer : startTimer}
            >
              {isRunning ? (
                <Pause size={32} color="white" />
              ) : (
                <Play size={32} color="white" />
              )}
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.controlButton, styles.secondaryButton]} 
              onPress={skipExercise}
            >
              <RotateCcw size={24} color={theme.text} />
              <Text style={styles.controlButtonText}>Skip</Text>
            </TouchableOpacity>
          </View>

          {/* Total Time */}
          <View style={styles.totalTimeContainer}>
            <Text style={styles.totalTimeText}>
              Total Time: {formatTime(totalElapsed)}
            </Text>
          </View>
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
    workoutTitle: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    content: {
      flex: 1,
      paddingHorizontal: 20,
      justifyContent: 'space-between',
    },
    progressContainer: {
      marginTop: 20,
    },
    progressText: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      textAlign: 'center',
      marginBottom: 8,
    },
    progressBar: {
      height: 8,
      backgroundColor: theme.border,
      borderRadius: 4,
    },
    progressFill: {
      height: '100%',
      backgroundColor: theme.primary,
      borderRadius: 4,
    },
    exerciseContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    phaseText: {
      fontSize: 18,
      fontFamily: 'Inter-SemiBold',
      marginBottom: 8,
    },
    exerciseName: {
      fontSize: 24,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      textAlign: 'center',
      marginBottom: 32,
    },
    timerContainer: {
      backgroundColor: theme.surface,
      borderRadius: 20,
      padding: 40,
      marginBottom: 32,
      shadowColor: theme.text,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 5,
    },
    timerText: {
      fontSize: 48,
      fontFamily: 'Inter-Bold',
      color: theme.primary,
      textAlign: 'center',
    },
    instructionsContainer: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      padding: 20,
      maxWidth: '100%',
    },
    instructionsTitle: {
      fontSize: 16,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 12,
    },
    instructionText: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      lineHeight: 20,
      marginBottom: 8,
    },
    controlsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      alignItems: 'center',
      paddingVertical: 20,
    },
    controlButton: {
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 25,
      minWidth: 80,
      minHeight: 80,
    },
    primaryButton: {
      backgroundColor: theme.primary,
      width: 100,
      height: 100,
    },
    secondaryButton: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      paddingHorizontal: 16,
      paddingVertical: 12,
      minHeight: 60,
    },
    controlButtonText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginTop: 4,
    },
    totalTimeContainer: {
      alignItems: 'center',
      paddingBottom: 20,
    },
    totalTimeText: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    completeContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 40,
    },
    completeTitle: {
      fontSize: 32,
      fontFamily: 'Inter-Bold',
      color: 'white',
      textAlign: 'center',
      marginBottom: 16,
    },
    completeSubtitle: {
      fontSize: 20,
      fontFamily: 'Inter-SemiBold',
      color: 'rgba(255,255,255,0.9)',
      textAlign: 'center',
      marginBottom: 8,
    },
    completeTime: {
      fontSize: 18,
      fontFamily: 'Inter-Regular',
      color: 'rgba(255,255,255,0.8)',
      textAlign: 'center',
      marginBottom: 40,
    },
    doneButton: {
      backgroundColor: 'rgba(255,255,255,0.2)',
      paddingHorizontal: 40,
      paddingVertical: 16,
      borderRadius: 25,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.3)',
    },
    doneButtonText: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: 'white',
    },
  });
}