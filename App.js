import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Animated,
  StatusBar,
  SafeAreaView,
  Platform,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';

export default function App() {
  const [isActive, setIsActive] = useState(false);
  const [intensity, setIntensity] = useState(0.4);

  // Animated value for the overlay opacity
  const overlayOpacity = useRef(new Animated.Value(0)).current;

  // Animated value for the toggle button scale (press feedback)
  const buttonScale = useRef(new Animated.Value(1)).current;

  // Animated value for the status indicator pulse
  const statusPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(overlayOpacity, {
      toValue: isActive ? intensity : 0,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, [isActive, intensity]);

  useEffect(() => {
    if (isActive) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(statusPulse, {
            toValue: 1.15,
            duration: 900,
            useNativeDriver: true,
          }),
          Animated.timing(statusPulse, {
            toValue: 1,
            duration: 900,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    } else {
      statusPulse.setValue(1);
    }
  }, [isActive]);

  const handleToggle = () => {
    // Button press animation
    Animated.sequence([
      Animated.timing(buttonScale, {
        toValue: 0.93,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(buttonScale, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();

    setIsActive((prev) => !prev);
  };

  const intensityPercent = Math.round(intensity * 100);

  return (
    <View style={styles.root}>
      <ExpoStatusBar style="light" />
      <StatusBar barStyle="light-content" backgroundColor="#0d0d1a" />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.appTitle}>Ochrana před{'\n'}modrým světlem</Text>
            <Text style={styles.appSubtitle}>Noční režim pro oči</Text>
          </View>

          {/* Status Card */}
          <View style={styles.statusCard}>
            <Animated.View
              style={[
                styles.statusDot,
                isActive ? styles.statusDotActive : styles.statusDotInactive,
                { transform: [{ scale: statusPulse }] },
              ]}
            />
            <Text style={[styles.statusText, isActive ? styles.statusTextActive : styles.statusTextInactive]}>
              {isActive ? 'Aktivní' : 'Neaktivní'}
            </Text>
          </View>

          {/* Toggle Button */}
          <Animated.View style={[styles.toggleButtonWrapper, { transform: [{ scale: buttonScale }] }]}>
            <TouchableOpacity
              style={[styles.toggleButton, isActive ? styles.toggleButtonOn : styles.toggleButtonOff]}
              onPress={handleToggle}
              activeOpacity={0.85}
            >
              <Text style={styles.toggleButtonIcon}>{isActive ? '🌙' : '☀️'}</Text>
              <Text style={styles.toggleButtonText}>
                {isActive ? 'Vypnout filtr' : 'Zapnout filtr'}
              </Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Intensity Section */}
          <View style={styles.intensityCard}>
            <View style={styles.intensityHeader}>
              <Text style={styles.intensityLabel}>Intenzita filtru</Text>
              <View style={styles.intensityBadge}>
                <Text style={styles.intensityValue}>{intensityPercent}%</Text>
              </View>
            </View>

            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={1}
              value={intensity}
              onValueChange={setIntensity}
              minimumTrackTintColor="#ff6400"
              maximumTrackTintColor="#3a3a5c"
              thumbTintColor="#ff8c00"
              step={0.01}
            />

            <View style={styles.sliderLabels}>
              <Text style={styles.sliderLabelText}>Slabý</Text>
              <Text style={styles.sliderLabelText}>Silný</Text>
            </View>
          </View>

          {/* Info Section */}
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>Jak to funguje?</Text>
            <Text style={styles.infoText}>
              Oranžový překryv redukuje modré světlo, které narušuje tvorbu melatoninu a ztěžuje usínání.
              Doporučujeme zapnout 1–2 hodiny před spaním.
            </Text>
          </View>

        </View>
      </SafeAreaView>

      {/* Orange/Amber Overlay — rendered on top, pointer events none so it doesn't block UI */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.overlay,
          { opacity: overlayOpacity },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0d0d1a',
  },
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 16 : 8,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },

  // Header
  header: {
    marginTop: 12,
    marginBottom: 8,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#f5e6d3',
    lineHeight: 36,
    letterSpacing: 0.3,
  },
  appSubtitle: {
    fontSize: 14,
    color: '#7a6e8a',
    marginTop: 4,
    letterSpacing: 0.5,
  },

  // Status Card
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16162a',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: '#2a2a45',
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  statusDotActive: {
    backgroundColor: '#ff7b00',
    shadowColor: '#ff7b00',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 4,
  },
  statusDotInactive: {
    backgroundColor: '#3a3a5c',
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  statusTextActive: {
    color: '#ff9a3c',
  },
  statusTextInactive: {
    color: '#5a5a80',
  },

  // Toggle Button
  toggleButtonWrapper: {
    alignItems: 'center',
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 40,
    width: '100%',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  toggleButtonOn: {
    backgroundColor: '#c45200',
    shadowColor: '#ff6400',
  },
  toggleButtonOff: {
    backgroundColor: '#1e1e38',
    shadowColor: '#000',
    borderWidth: 1,
    borderColor: '#3a3a5c',
  },
  toggleButtonIcon: {
    fontSize: 22,
    marginRight: 12,
  },
  toggleButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#f5e6d3',
    letterSpacing: 0.4,
  },

  // Intensity Card
  intensityCard: {
    backgroundColor: '#16162a',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: '#2a2a45',
  },
  intensityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  intensityLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#c8b8d8',
    letterSpacing: 0.3,
  },
  intensityBadge: {
    backgroundColor: '#2a1a0a',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#ff6400',
  },
  intensityValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ff9a3c',
  },
  slider: {
    width: '100%',
    height: 44,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  sliderLabelText: {
    fontSize: 12,
    color: '#5a5a80',
    letterSpacing: 0.3,
  },

  // Info Card
  infoCard: {
    backgroundColor: '#16162a',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: '#2a2a45',
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#7a6e8a',
    marginBottom: 6,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  infoText: {
    fontSize: 13,
    color: '#5a5a80',
    lineHeight: 20,
  },

  // Full-screen orange overlay
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgb(255, 100, 0)',
  },
});
