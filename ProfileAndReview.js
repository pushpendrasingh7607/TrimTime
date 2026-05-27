// ProfileScreen.js
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image,
  Switch, Alert, TextInput
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors, Fonts, Spacing, Radius } from '../../utils/theme';
import { useAuthStore } from '../../store/authStore';

export const ProfileScreen = ({ navigation }) => {
  const { user, logout, updateUser } = useAuthStore();
  const [darkMode, setDarkMode] = useState(user?.preferences?.darkMode || false);

  const menuItems = [
    { icon: 'calendar-clock', label: 'My Appointments', onPress: () => navigation.navigate('Appointments'), color: Colors.info },
    { icon: 'bell-outline', label: 'Notifications', onPress: () => navigation.navigate('Notifications'), color: Colors.accent },
    { icon: 'gift-outline', label: 'Loyalty Points', value: `${user?.loyaltyPoints || 0} pts`, color: Colors.gold },
    { icon: 'share-variant', label: 'Refer & Earn', value: user?.referralCode, color: Colors.success },
    { icon: 'help-circle-outline', label: 'Help & Support', color: Colors.info },
    { icon: 'file-document-outline', label: 'Terms & Privacy', color: Colors.dark.textMuted },
    { icon: 'star-outline', label: 'Rate the App', color: Colors.gold }
  ];

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout }
    ]);
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            {user?.profileImage
              ? <Image source={{ uri: user.profileImage }} style={styles.avatarImage} />
              : <Text style={styles.avatarInitial}>{user?.name?.[0]?.toUpperCase() || '?'}</Text>
            }
            <TouchableOpacity style={styles.avatarEdit}>
              <Icon name="camera" size={14} color={Colors.white} />
            </TouchableOpacity>
          </View>
          <Text style={styles.profileName}>{user?.name || 'User'}</Text>
          <Text style={styles.profilePhone}>{user?.phone || user?.email}</Text>
          <View style={styles.loyaltyRow}>
            <Icon name="star-circle" size={16} color={Colors.gold} />
            <Text style={styles.loyaltyText}>{user?.loyaltyPoints || 0} Loyalty Points</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Dark Mode Toggle */}
        <View style={styles.menuCard}>
          <View style={styles.menuItem}>
            <View style={[styles.menuIcon, { backgroundColor: Colors.dark.textMuted + '20' }]}>
              <Icon name="moon-waning-crescent" size={20} color={Colors.dark.textMuted} />
            </View>
            <Text style={styles.menuLabel}>Dark Mode</Text>
            <Switch
              value={darkMode}
              onValueChange={val => { setDarkMode(val); updateUser({ preferences: { darkMode: val } }); }}
              trackColor={{ false: Colors.dark.input, true: Colors.accent + '80' }}
              thumbColor={darkMode ? Colors.accent : Colors.dark.textMuted}
            />
          </View>
        </View>

        <View style={styles.menuCard}>
          {menuItems.map((item, idx) => (
            <TouchableOpacity
              key={idx}
              style={[styles.menuItem, idx < menuItems.length - 1 && styles.menuItemBorder]}
              onPress={item.onPress}
            >
              <View style={[styles.menuIcon, { backgroundColor: (item.color || Colors.accent) + '20' }]}>
                <Icon name={item.icon} size={20} color={item.color || Colors.accent} />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <View style={styles.menuRight}>
                {item.value && <Text style={styles.menuValue}>{item.value}</Text>}
                <Icon name="chevron-right" size={18} color={Colors.dark.textMuted} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Icon name="logout" size={20} color={Colors.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>TrimTime v1.0.0</Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: { paddingTop: 50, paddingBottom: Spacing.xl },
  profileSection: { alignItems: 'center', gap: 8 },
  avatar: {
    width: 86, height: 86, borderRadius: 43,
    backgroundColor: Colors.accent + '30',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 3, borderColor: Colors.accent,
    position: 'relative'
  },
  avatarImage: { width: 80, height: 80, borderRadius: 40 },
  avatarInitial: { color: Colors.white, fontSize: 36, fontFamily: Fonts.bold },
  avatarEdit: {
    position: 'absolute', bottom: 0, right: 0,
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: Colors.accent, justifyContent: 'center', alignItems: 'center'
  },
  profileName: { color: Colors.white, fontSize: 22, fontFamily: Fonts.bold },
  profilePhone: { color: 'rgba(255,255,255,0.7)', fontSize: 14 },
  loyaltyRow: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 14, paddingVertical: 5, borderRadius: Radius.round },
  loyaltyText: { color: Colors.gold, fontSize: 13, fontFamily: Fonts.medium },
  content: { flex: 1, padding: Spacing.md },
  menuCard: { backgroundColor: Colors.dark.card, borderRadius: Radius.lg, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.dark.cardBorder, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.md },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: Colors.dark.divider },
  menuIcon: { width: 40, height: 40, borderRadius: Radius.sm, justifyContent: 'center', alignItems: 'center' },
  menuLabel: { flex: 1, color: Colors.white, fontSize: 14, fontFamily: Fonts.medium },
  menuRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  menuValue: { color: Colors.dark.textMuted, fontSize: 13 },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm,
    backgroundColor: Colors.error + '15', borderRadius: Radius.lg,
    paddingVertical: 15, marginBottom: Spacing.md,
    borderWidth: 1, borderColor: Colors.error + '30'
  },
  logoutText: { color: Colors.error, fontSize: 15, fontFamily: Fonts.semiBold },
  versionText: { color: Colors.dark.textMuted, fontSize: 12, textAlign: 'center', marginBottom: Spacing.xl }
});

// ReviewScreen.js — export separately
export const ReviewScreen = ({ route, navigation }) => {
  const { appointment } = route.params;
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const { reviewAPI } = require('../../services/api');

  const handleSubmit = async () => {
    if (rating === 0) { Alert.alert('Rate', 'Please select a rating'); return; }
    try {
      setLoading(true);
      await reviewAPI.submit({ appointmentId: appointment._id, rating, comment });
      Alert.alert('Thank You!', 'Your review has been submitted.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.dark.background }}>
      <LinearGradient colors={Colors.gradientPrimary} style={{ paddingTop: 50, paddingBottom: 16, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={{ color: Colors.white, fontSize: 18, fontFamily: Fonts.bold }}>Leave a Review</Text>
      </LinearGradient>

      <ScrollView style={{ flex: 1, padding: 20 }}>
        <View style={{ alignItems: 'center', marginBottom: 30 }}>
          <Icon name="star-circle" size={64} color={Colors.gold} />
          <Text style={{ color: Colors.white, fontSize: 20, fontFamily: Fonts.bold, marginTop: 12 }}>How was your experience?</Text>
          <Text style={{ color: Colors.dark.textSecondary, fontSize: 14, marginTop: 6 }}>{appointment.barberId?.shopName}</Text>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 30 }}>
          {[1,2,3,4,5].map(s => (
            <TouchableOpacity key={s} onPress={() => setRating(s)}>
              <Icon name="star" size={44} color={s <= rating ? Colors.gold : Colors.dark.inputBorder} />
            </TouchableOpacity>
          ))}
        </View>

        <Text style={{ color: Colors.white, fontSize: 14, fontFamily: Fonts.medium, marginBottom: 8 }}>Write your review (optional)</Text>
        <TextInput
          style={{ backgroundColor: Colors.dark.card, borderRadius: 12, padding: 14, color: Colors.white, minHeight: 100, textAlignVertical: 'top', borderWidth: 1, borderColor: Colors.dark.cardBorder, fontSize: 14 }}
          placeholder="Share your experience..."
          placeholderTextColor={Colors.dark.textMuted}
          multiline
          value={comment}
          onChangeText={setComment}
        />

        <TouchableOpacity onPress={handleSubmit} disabled={loading || rating === 0} style={{ marginTop: 24 }}>
          <LinearGradient colors={rating > 0 ? Colors.gradientAccent : [Colors.dark.input, Colors.dark.input]} style={{ borderRadius: 12, paddingVertical: 15, alignItems: 'center' }}>
            <Text style={{ color: rating > 0 ? Colors.white : Colors.dark.textMuted, fontSize: 16, fontFamily: Fonts.semiBold }}>Submit Review</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default ProfileScreen;
