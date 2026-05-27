import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import auth from '@react-native-firebase/auth';

import { Colors, Fonts, Spacing, Radius } from '../../utils/theme';
import { useAuthStore } from '../../store/authStore';

const BarberRegisterScreen = ({ navigation }) => {
  const { registerBarber } = useAuthStore();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    shopName: '',
    street: '',
    city: '',
    state: '',
    pincode: ''
  });

  const [confirmation, setConfirmation] = useState(null);
  const [otp, setOtp] = useState('');

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSendOTP = async () => {
    if (!form.phone || form.phone.length < 10) {
      Alert.alert('Error', 'Enter a valid 10-digit phone number');
      return;
    }
    try {
      setLoading(true);
      const conf = await auth().signInWithPhoneNumber(`+91${form.phone}`);
      setConfirmation(conf);
      setStep(2);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!form.shopName || !form.city) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }
    try {
      setLoading(true);
      const result = await confirmation.confirm(otp);
      const idToken = await result.user.getIdToken();

      await registerBarber({
        idToken,
        name: form.name,
        phone: `+91${form.phone}`,
        shopName: form.shopName,
        address: {
          street: form.street,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
          fullAddress: `${form.street}, ${form.city}, ${form.state} - ${form.pincode}`
        }
      });
      // Navigation handled by auth state
    } catch (err) {
      Alert.alert('Registration Failed', err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const InputField = ({ icon, label, field, placeholder, keyboardType, maxLength }) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={styles.inputWrapper}>
        <Icon name={icon} size={18} color={Colors.dark.textMuted} />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={Colors.dark.textMuted}
          value={form[field]}
          onChangeText={val => update(field, val)}
          keyboardType={keyboardType || 'default'}
          maxLength={maxLength}
        />
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={24} color={Colors.white} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Register Your Shop</Text>
          <Text style={styles.headerSubtitle}>Step {step} of 2</Text>
        </View>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {step === 1 ? (
          <View style={styles.stepContent}>
            <View style={styles.stepIcon}>
              <Icon name="account-circle" size={40} color={Colors.accent} />
            </View>
            <Text style={styles.stepTitle}>Your Details</Text>
            <Text style={styles.stepSubtitle}>Tell us about yourself and your shop</Text>

            <InputField icon="account" label="Your Full Name *" field="name" placeholder="Enter your name" />
            <InputField icon="phone" label="Phone Number *" field="phone" placeholder="10-digit mobile number" keyboardType="phone-pad" maxLength={10} />
            <InputField icon="store" label="Shop Name *" field="shopName" placeholder="e.g. Classic Cuts" />
            <InputField icon="map-marker" label="Street Address" field="street" placeholder="Building, street" />
            <InputField icon="city-variant" label="City *" field="city" placeholder="e.g. Mumbai" />
            <InputField icon="map" label="State" field="state" placeholder="e.g. Maharashtra" />
            <InputField icon="pin" label="Pincode" field="pincode" placeholder="6-digit pincode" keyboardType="number-pad" maxLength={6} />

            <TouchableOpacity onPress={handleSendOTP} disabled={loading} style={styles.actionBtn}>
              <LinearGradient colors={Colors.gradientAccent} style={styles.actionBtnGradient}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                {loading
                  ? <ActivityIndicator size="small" color={Colors.white} />
                  : <>
                    <Text style={styles.actionBtnText}>Send OTP & Continue</Text>
                    <Icon name="arrow-right" size={20} color={Colors.white} />
                  </>
                }
              </LinearGradient>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.stepContent}>
            <View style={styles.stepIcon}>
              <Icon name="message-text" size={40} color={Colors.accent} />
            </View>
            <Text style={styles.stepTitle}>Verify OTP</Text>
            <Text style={styles.stepSubtitle}>Enter the 6-digit code sent to +91{form.phone}</Text>

            <View style={styles.otpInput}>
              <TextInput
                style={styles.otpField}
                placeholder="Enter 6-digit OTP"
                placeholderTextColor={Colors.dark.textMuted}
                value={otp}
                onChangeText={setOtp}
                keyboardType="number-pad"
                maxLength={6}
                textAlign="center"
              />
            </View>

            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Registration Summary</Text>
              {[
                { label: 'Name', value: form.name },
                { label: 'Phone', value: `+91${form.phone}` },
                { label: 'Shop', value: form.shopName },
                { label: 'City', value: form.city }
              ].map((row, idx) => (
                <View key={idx} style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>{row.label}</Text>
                  <Text style={styles.summaryValue}>{row.value}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity onPress={handleRegister} disabled={loading || otp.length < 6} style={styles.actionBtn}>
              <LinearGradient
                colors={otp.length === 6 ? Colors.gradientAccent : [Colors.dark.input, Colors.dark.input]}
                style={styles.actionBtnGradient}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              >
                {loading
                  ? <ActivityIndicator size="small" color={Colors.white} />
                  : <>
                    <Icon name="store-check" size={20} color={otp.length === 6 ? Colors.white : Colors.dark.textMuted} />
                    <Text style={[styles.actionBtnText, otp.length < 6 && { color: Colors.dark.textMuted }]}>
                      Complete Registration
                    </Text>
                  </>
                }
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setStep(1)} style={styles.editBtn}>
              <Icon name="pencil" size={16} color={Colors.accent} />
              <Text style={styles.editBtnText}>Edit Details</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 50, paddingBottom: Spacing.md, paddingHorizontal: Spacing.md
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { color: Colors.white, fontSize: 18, fontFamily: Fonts.bold },
  headerSubtitle: { color: 'rgba(255,255,255,0.7)', fontSize: 12, textAlign: 'center' },
  content: { flex: 1 },
  stepContent: { padding: Spacing.lg },
  stepIcon: {
    width: 72, height: 72, borderRadius: 20,
    backgroundColor: Colors.accent + '20',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: Spacing.md
  },
  stepTitle: { color: Colors.white, fontSize: 24, fontFamily: Fonts.bold, marginBottom: 4 },
  stepSubtitle: { color: Colors.dark.textSecondary, fontSize: 14, marginBottom: Spacing.lg },
  inputGroup: { marginBottom: Spacing.md },
  inputLabel: { color: Colors.dark.textSecondary, fontSize: 13, fontFamily: Fonts.medium, marginBottom: 6 },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.dark.card, borderRadius: Radius.md,
    paddingHorizontal: Spacing.md, paddingVertical: 12,
    borderWidth: 1, borderColor: Colors.dark.cardBorder
  },
  input: { flex: 1, color: Colors.white, fontFamily: Fonts.regular, fontSize: 15 },
  actionBtn: { marginTop: Spacing.md },
  actionBtnGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, borderRadius: Radius.md, paddingVertical: 15
  },
  actionBtnText: { color: Colors.white, fontSize: 16, fontFamily: Fonts.semiBold },
  otpInput: { marginBottom: Spacing.lg },
  otpField: {
    backgroundColor: Colors.dark.card, borderRadius: Radius.md,
    borderWidth: 2, borderColor: Colors.accent,
    paddingVertical: 16, color: Colors.white,
    fontSize: 26, fontFamily: Fonts.bold, letterSpacing: 8
  },
  summaryCard: {
    backgroundColor: Colors.dark.card, borderRadius: Radius.lg,
    padding: Spacing.md, marginBottom: Spacing.md,
    borderWidth: 1, borderColor: Colors.dark.cardBorder
  },
  summaryTitle: { color: Colors.white, fontSize: 15, fontFamily: Fonts.semiBold, marginBottom: Spacing.sm },
  summaryRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: Colors.dark.divider
  },
  summaryLabel: { color: Colors.dark.textSecondary, fontSize: 13 },
  summaryValue: { color: Colors.white, fontSize: 13, fontFamily: Fonts.medium },
  editBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, marginTop: Spacing.md
  },
  editBtnText: { color: Colors.accent, fontSize: 14, fontFamily: Fonts.medium }
});

export default BarberRegisterScreen;
