import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors, Fonts, Spacing, Radius } from '../../utils/theme';

const { height } = Dimensions.get('window');

const RoleSelectScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.background}>
        <View style={styles.header}>
          <View style={styles.logoCircle}>
            <Icon name="scissors-cutting" size={36} color={Colors.white} />
          </View>
          <Text style={styles.welcomeTitle}>Welcome to TrimTime!</Text>
          <Text style={styles.welcomeSubtitle}>How do you want to use the app?</Text>
        </View>

        <View style={styles.cardsContainer}>
          {/* Customer Card */}
          <TouchableOpacity
            style={styles.roleCard}
            onPress={() => navigation.replace('CustomerMain')}
            activeOpacity={0.85}
          >
            <View style={[styles.roleIconBg, { backgroundColor: Colors.info + '20' }]}>
              <Icon name="account" size={48} color={Colors.info} />
            </View>
            <Text style={styles.roleTitle}>I'm a Customer</Text>
            <Text style={styles.roleDesc}>Book appointments, track queue in real-time, and discover top barbers near you.</Text>
            <View style={styles.roleFeatures}>
              {['Book slots', 'Track queue live', 'Pay online'].map((f, i) => (
                <View key={i} style={styles.roleFeatureItem}>
                  <Icon name="check-circle" size={14} color={Colors.info} />
                  <Text style={styles.roleFeatureText}>{f}</Text>
                </View>
              ))}
            </View>
            <View style={[styles.roleBtn, { backgroundColor: Colors.info }]}>
              <Text style={styles.roleBtnText}>Continue as Customer</Text>
              <Icon name="arrow-right" size={18} color={Colors.white} />
            </View>
          </TouchableOpacity>

          {/* Barber Card */}
          <TouchableOpacity
            style={styles.roleCard}
            onPress={() => navigation.navigate('BarberRegister')}
            activeOpacity={0.85}
          >
            <View style={[styles.roleIconBg, { backgroundColor: Colors.accent + '20' }]}>
              <Icon name="store" size={48} color={Colors.accent} />
            </View>
            <Text style={styles.roleTitle}>I'm a Barber</Text>
            <Text style={styles.roleDesc}>Manage your shop, accept bookings, track queue and earnings in one place.</Text>
            <View style={styles.roleFeatures}>
              {['Manage queue', 'Accept bookings', 'Track earnings'].map((f, i) => (
                <View key={i} style={styles.roleFeatureItem}>
                  <Icon name="check-circle" size={14} color={Colors.accent} />
                  <Text style={styles.roleFeatureText}>{f}</Text>
                </View>
              ))}
            </View>
            <View style={[styles.roleBtn, { backgroundColor: Colors.accent }]}>
              <Text style={styles.roleBtnText}>Register My Shop</Text>
              <Icon name="arrow-right" size={18} color={Colors.white} />
            </View>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  background: { flex: 1 },
  header: { alignItems: 'center', paddingTop: 60, paddingBottom: Spacing.lg, gap: Spacing.sm },
  logoCircle: {
    width: 72, height: 72, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: Spacing.sm
  },
  welcomeTitle: { color: Colors.white, fontSize: 26, fontFamily: Fonts.bold },
  welcomeSubtitle: { color: 'rgba(255,255,255,0.75)', fontSize: 15 },
  cardsContainer: { flex: 1, padding: Spacing.md, gap: Spacing.md, justifyContent: 'center' },
  roleCard: {
    backgroundColor: Colors.dark.card, borderRadius: Radius.xl,
    padding: Spacing.lg, gap: Spacing.sm,
    borderWidth: 1, borderColor: Colors.dark.cardBorder
  },
  roleIconBg: {
    width: 76, height: 76, borderRadius: 20,
    justifyContent: 'center', alignItems: 'center',
    alignSelf: 'flex-start'
  },
  roleTitle: { color: Colors.white, fontSize: 20, fontFamily: Fonts.bold },
  roleDesc: { color: Colors.dark.textSecondary, fontSize: 13, lineHeight: 20 },
  roleFeatures: { gap: 6 },
  roleFeatureItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  roleFeatureText: { color: Colors.dark.textSecondary, fontSize: 13 },
  roleBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, borderRadius: Radius.md, paddingVertical: 12, marginTop: 4
  },
  roleBtnText: { color: Colors.white, fontSize: 14, fontFamily: Fonts.semiBold }
});

export default RoleSelectScreen;
