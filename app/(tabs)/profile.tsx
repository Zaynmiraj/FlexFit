import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme, ThemeType } from '@/contexts/ThemeContext';
import { useUser } from '@/contexts/UserContext';
import { 
  User, 
  Settings, 
  Bell, 
  Palette, 
  Info, 
  Shield, 
  HelpCircle, 
  LogOut,
  ChevronRight,
  Moon,
  Sun,
  Zap,
  Edit
} from 'lucide-react-native';
import ProfileSetupModal from '@/components/ProfileSetupModal';
import ErrorBoundary from '@/components/ErrorBoundary';

export default function ProfileScreen() {
  const { theme, themeType, setTheme } = useTheme();
  const { profile, isProfileComplete } = useUser();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [showProfileSetup, setShowProfileSetup] = useState(false);

  const styles = createStyles(theme);

  const profileSections = [
    {
      title: 'Account',
      items: [
        {
          id: 'profile',
          label: 'Edit Profile',
          icon: Edit,
          onPress: () => setShowProfileSetup(true),
        },
        {
          id: 'notifications',
          label: 'Notifications',
          icon: Bell,
          onPress: () => {},
          hasSwitch: true,
          switchValue: notificationsEnabled,
          onSwitchChange: setNotificationsEnabled,
        },
      ],
    },
    {
      title: 'Appearance',
      items: [
        {
          id: 'theme',
          label: 'Theme',
          icon: Palette,
          subtitle: `Current: ${themeType.charAt(0).toUpperCase() + themeType.slice(1)}`,
          onPress: () => showThemeSelector(),
        },
      ],
    },
    {
      title: 'Support',
      items: [
        {
          id: 'about',
          label: 'About FitTracker',
          icon: Info,
          onPress: () => showAboutApp(),
        },
        {
          id: 'privacy',
          label: 'Privacy Policy',
          icon: Shield,
          onPress: () => showPrivacyPolicy(),
        },
        {
          id: 'help',
          label: 'Help & Support',
          icon: HelpCircle,
          onPress: () => showHelpSupport(),
        },
      ],
    },
  ];

  const showThemeSelector = () => {
    Alert.alert(
      'Choose Theme',
      'Select your preferred app theme',
      [
        {
          text: 'Light',
          onPress: () => setTheme('light'),
          style: themeType === 'light' ? 'destructive' : 'default',
        },
        {
          text: 'Dark',
          onPress: () => setTheme('dark'),
          style: themeType === 'dark' ? 'destructive' : 'default',
        },
        {
          text: 'Purple',
          onPress: () => setTheme('purple'),
          style: themeType === 'purple' ? 'destructive' : 'default',
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  const showAboutApp = () => {
    Alert.alert(
      'About FitTracker',
      `FitTracker - Your Personal Fitness Companion

Version: 1.0.0

FitTracker is designed to help you achieve your fitness goals through personalized workout plans, progress tracking, and daily challenges.

Features:
• Customizable workout plans
• Progress tracking with charts
• Daily fitness challenges
• Goal setting and achievements
• Multiple themes
• Offline capability

Built with React Native and Expo for the best cross-platform experience.

© 2024 FitTracker. All rights reserved.`,
      [{ text: 'OK' }]
    );
  };

  const showPrivacyPolicy = () => {
    Alert.alert(
      'Privacy Policy',
      `FitTracker Privacy Policy

Your privacy is important to us. This policy explains how we collect, use, and protect your information.

Data Collection:
• Personal fitness data (workouts, progress)
• App usage statistics
• Device information

Data Usage:
• Personalize your fitness experience
• Track your progress and achievements
• Improve app functionality

Data Protection:
• All data is stored locally on your device
• No personal data is shared with third parties
• You can delete your data at any time

Contact us at privacy@fittracker.com for questions.

Last updated: January 2024`,
      [{ text: 'OK' }]
    );
  };

  const showHelpSupport = () => {
    Alert.alert(
      'Help & Support',
      `Need help with FitTracker?

Common Questions:
• How to set up my profile?
• How to track workouts?
• How to change themes?
• How to set fitness goals?

Support Options:
• Email: support@fittracker.com
• FAQ: Available in the app
• Community: Join our fitness community

We're here to help you achieve your fitness goals!`,
      [{ text: 'OK' }]
    );
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out? Your data will remain on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive',
          onPress: () => {
            // In a real app, this would handle sign out logic
            Alert.alert('Signed Out', 'You have been signed out successfully.');
          }
        },
      ]
    );
  };

  const getThemeIcon = (themeType: ThemeType) => {
    switch (themeType) {
      case 'light': return Sun;
      case 'dark': return Moon;
      case 'purple': return Zap;
      default: return Palette;
    }
  };

  const ThemeIcon = getThemeIcon(themeType);

  return (
    <ErrorBoundary>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
          <TouchableOpacity style={styles.settingsButton}>
            <Settings size={24} color={theme.text} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Profile Header */}
          <View style={styles.profileHeader}>
            <View style={styles.avatarContainer}>
              <View style={styles.avatar}>
                <User size={40} color={theme.primary} />
              </View>
              <View style={styles.themeIndicator}>
                <ThemeIcon size={16} color="white" />
              </View>
            </View>
            <Text style={styles.profileName}>
              {profile?.name || 'Complete Your Profile'}
            </Text>
            {isProfileComplete ? (
              <View style={styles.profileStats}>
                <Text style={styles.profileStat}>
                  Goal: {profile?.fitnessGoal?.replace('_', ' ').toUpperCase()}
                </Text>
                <Text style={styles.profileStat}>•</Text>
                <Text style={styles.profileStat}>
                  Level: {profile?.activityLevel?.toUpperCase()}
                </Text>
              </View>
            ) : (
              <TouchableOpacity 
                style={styles.completeProfileButton}
                onPress={() => setShowProfileSetup(true)}
              >
                <Text style={styles.completeProfileText}>Complete Profile Setup</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Profile Sections */}
          {profileSections.map((section, sectionIndex) => (
            <View key={section.title} style={styles.section}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <View style={styles.sectionContent}>
                {section.items.map((item, itemIndex) => (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.menuItem,
                      itemIndex === section.items.length - 1 && styles.lastMenuItem,
                    ]}
                    onPress={item.onPress}
                    disabled={item.hasSwitch}
                  >
                    <View style={styles.menuItemLeft}>
                      <View style={styles.menuIcon}>
                        <item.icon size={20} color={theme.primary} />
                      </View>
                      <View style={styles.menuItemContent}>
                        <Text style={styles.menuItemLabel}>{item.label}</Text>
                        {item.subtitle && (
                          <Text style={styles.menuItemSubtitle}>{item.subtitle}</Text>
                        )}
                      </View>
                    </View>
                    {item.hasSwitch ? (
                      <Switch
                        value={item.switchValue}
                        onValueChange={item.onSwitchChange}
                        trackColor={{ false: theme.border, true: theme.primary }}
                        thumbColor="white"
                      />
                    ) : (
                      <ChevronRight size={20} color={theme.textSecondary} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}

          {/* App Info */}
          <View style={styles.appInfo}>
            <Text style={styles.appName}>FitTracker</Text>
            <Text style={styles.appVersion}>Version 1.0.0</Text>
            <Text style={styles.appDescription}>
              Your personal fitness companion for achieving health and wellness goals.
            </Text>
          </View>

          {/* Logout Button */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
            <LogOut size={20} color={theme.error} />
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </ScrollView>

        <ProfileSetupModal
          visible={showProfileSetup}
          onClose={() => setShowProfileSetup(false)}
        />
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
    settingsButton: {
      padding: 8,
      borderRadius: 20,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
    },
    profileHeader: {
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingBottom: 32,
    },
    avatarContainer: {
      position: 'relative',
      marginBottom: 16,
    },
    avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: `${theme.primary}20`,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 3,
      borderColor: theme.primary,
    },
    themeIndicator: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: theme.primary,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: theme.background,
    },
    profileName: {
      fontSize: 24,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 8,
      textAlign: 'center',
    },
    profileStats: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    profileStat: {
      fontSize: 14,
      fontFamily: 'Inter-Medium',
      color: theme.textSecondary,
      marginHorizontal: 8,
    },
    completeProfileButton: {
      backgroundColor: theme.primary,
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 20,
    },
    completeProfileText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: 'white',
    },
    section: {
      marginBottom: 24,
      paddingHorizontal: 20,
    },
    sectionTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 12,
    },
    sectionContent: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      shadowColor: theme.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    lastMenuItem: {
      borderBottomWidth: 0,
    },
    menuItemLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    menuIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: `${theme.primary}15`,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    menuItemContent: {
      flex: 1,
    },
    menuItemLabel: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 2,
    },
    menuItemSubtitle: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    appInfo: {
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 24,
    },
    appName: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 4,
    },
    appVersion: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginBottom: 8,
    },
    appDescription: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
      lineHeight: 18,
      maxWidth: 280,
    },
    logoutButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginHorizontal: 20,
      marginBottom: 32,
      paddingVertical: 16,
      backgroundColor: theme.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.error,
    },
    logoutText: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.error,
      marginLeft: 8,
    },
  });
}