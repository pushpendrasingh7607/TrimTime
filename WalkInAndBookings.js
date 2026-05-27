// WalkInScreen.js
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Alert, ActivityIndicator, ScrollView
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors, Fonts, Spacing, Radius } from '../../utils/theme';
import { appointmentAPI, barberAPI } from '../../services/api';

export const WalkInScreen = ({ navigation }) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedService, setSelectedService] = useState(null);
  const [barberServices, setBarberServices] = useState([]);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => { loadServices(); }, []);

  const loadServices = async () => {
    try {
      const { data } = await barberAPI.getMyProfile();
      setBarberServices(data.data.barber?.services?.filter(s => s.isActive) || []);
    } catch {}
  };

  const handleAdd = async () => {
    if (!customerName.trim()) { Alert.alert('Error', 'Enter customer name'); return; }
    if (!selectedService) { Alert.alert('Error', 'Select a service'); return; }
    try {
      setLoading(true);
      const { data } = await appointmentAPI.addWalkIn({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        serviceId: selectedService._id
      });
      Alert.alert('Added!', `Token #${data.data.tokenNumber} issued`, [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to add customer');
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
        <Text style={{ color: Colors.white, fontSize: 18, fontFamily: Fonts.bold }}>Add Walk-In Customer</Text>
      </LinearGradient>

      <ScrollView style={{ flex: 1, padding: 20 }}>
        <View style={{ marginBottom: 20 }}>
          <Text style={{ color: Colors.dark.textSecondary, fontSize: 13, marginBottom: 6, fontFamily: Fonts.medium }}>Customer Name *</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: Colors.dark.card, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: Colors.dark.cardBorder }}>
            <Icon name="account" size={18} color={Colors.dark.textMuted} />
            <TextInput style={{ flex: 1, color: Colors.white, fontSize: 15 }} placeholder="Customer's name" placeholderTextColor={Colors.dark.textMuted} value={customerName} onChangeText={setCustomerName} />
          </View>
        </View>

        <View style={{ marginBottom: 20 }}>
          <Text style={{ color: Colors.dark.textSecondary, fontSize: 13, marginBottom: 6, fontFamily: Fonts.medium }}>Phone (Optional)</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: Colors.dark.card, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: Colors.dark.cardBorder }}>
            <Icon name="phone" size={18} color={Colors.dark.textMuted} />
            <TextInput style={{ flex: 1, color: Colors.white, fontSize: 15 }} placeholder="Phone number" placeholderTextColor={Colors.dark.textMuted} value={customerPhone} onChangeText={setCustomerPhone} keyboardType="phone-pad" />
          </View>
        </View>

        <Text style={{ color: Colors.dark.textSecondary, fontSize: 13, marginBottom: 12, fontFamily: Fonts.medium }}>Select Service *</Text>
        {barberServices.map(service => (
          <TouchableOpacity key={service._id} onPress={() => setSelectedService(service)}
            style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.dark.card, borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1.5, borderColor: selectedService?._id === service._id ? Colors.accent : Colors.dark.cardBorder }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: Colors.white, fontSize: 15, fontFamily: Fonts.semiBold }}>{service.name}</Text>
              <Text style={{ color: Colors.dark.textMuted, fontSize: 12, marginTop: 2 }}>{service.duration} min</Text>
            </View>
            <Text style={{ color: Colors.accent, fontSize: 18, fontFamily: Fonts.bold }}>₹{service.price}</Text>
            {selectedService?._id === service._id && <Icon name="check-circle" size={22} color={Colors.accent} style={{ marginLeft: 10 }} />}
          </TouchableOpacity>
        ))}

        <TouchableOpacity onPress={handleAdd} disabled={loading} style={{ marginTop: 20 }}>
          <LinearGradient colors={Colors.gradientAccent} style={{ borderRadius: 12, paddingVertical: 15, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
            {loading ? <ActivityIndicator size="small" color={Colors.white} /> : <>
              <Icon name="account-plus" size={20} color={Colors.white} />
              <Text style={{ color: Colors.white, fontSize: 16, fontFamily: Fonts.semiBold }}>Issue Token & Add to Queue</Text>
            </>}
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

// BarberBookingsScreen.js
export const BarberBookingsScreen = ({ navigation }) => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const { appointmentAPI: aptAPI } = require('../../services/api');

  React.useEffect(() => { loadAppointments(); }, [selectedDate]);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      const { data } = await aptAPI.getBarberAppointments({ date: selectedDate });
      setAppointments(data.data.appointments || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleStatus = async (id, status) => {
    try {
      await aptAPI.updateStatus(id, status);
      loadAppointments();
    } catch { Alert.alert('Error', 'Failed to update status'); }
  };

  const getStatusColor = (s) => ({ confirmed: Colors.success, pending: Colors.warning, completed: Colors.info, cancelled: Colors.error, in_service: Colors.accent }[s] || Colors.dark.textMuted);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.dark.background }}>
      <LinearGradient colors={Colors.gradientPrimary} style={{ paddingTop: 50, paddingBottom: 16, paddingHorizontal: 16 }}>
        <Text style={{ color: Colors.white, fontSize: 20, fontFamily: Fonts.bold }}>Today's Bookings</Text>
        <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13 }}>{selectedDate}</Text>
      </LinearGradient>

      {loading ? <ActivityIndicator size="large" color={Colors.accent} style={{ marginTop: 40 }} /> : (
        <FlatList
          data={appointments}
          keyExtractor={a => a._id}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          renderItem={({ item }) => (
            <View style={{ backgroundColor: Colors.dark.card, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: Colors.dark.cardBorder }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: Colors.white, fontSize: 15, fontFamily: Fonts.semiBold }}>{item.customerId?.name}</Text>
                  <Text style={{ color: Colors.dark.textMuted, fontSize: 12, marginTop: 2 }}>{item.customerId?.phone}</Text>
                </View>
                <View style={{ backgroundColor: getStatusColor(item.status) + '20', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, alignSelf: 'flex-start' }}>
                  <Text style={{ color: getStatusColor(item.status), fontSize: 11, fontFamily: Fonts.semiBold, textTransform: 'capitalize' }}>{item.status}</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 16, marginBottom: 12 }}>
                <Text style={{ color: Colors.dark.textSecondary, fontSize: 13 }}>✂️ {item.service?.name}</Text>
                <Text style={{ color: Colors.dark.textSecondary, fontSize: 13 }}>⏰ {item.timeSlot?.start}</Text>
                <Text style={{ color: Colors.gold, fontSize: 13, fontFamily: Fonts.semiBold }}>₹{item.service?.price}</Text>
              </View>
              {item.status === 'confirmed' && (
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <TouchableOpacity onPress={() => handleStatus(item._id, 'in_service')} style={{ flex: 1, backgroundColor: Colors.accent + '20', borderRadius: 8, padding: 8, alignItems: 'center' }}>
                    <Text style={{ color: Colors.accent, fontSize: 13, fontFamily: Fonts.semiBold }}>Start Service</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleStatus(item._id, 'completed')} style={{ flex: 1, backgroundColor: Colors.success + '20', borderRadius: 8, padding: 8, alignItems: 'center' }}>
                    <Text style={{ color: Colors.success, fontSize: 13, fontFamily: Fonts.semiBold }}>Mark Done</Text>
                  </TouchableOpacity>
                </View>
              )}
              {item.status === 'in_service' && (
                <TouchableOpacity onPress={() => handleStatus(item._id, 'completed')} style={{ backgroundColor: Colors.success + '20', borderRadius: 8, padding: 10, alignItems: 'center' }}>
                  <Text style={{ color: Colors.success, fontSize: 14, fontFamily: Fonts.semiBold }}>✓ Mark Completed</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', paddingTop: 60, gap: 12 }}>
              <Icon name="calendar-blank" size={50} color={Colors.dark.textMuted} />
              <Text style={{ color: Colors.white, fontSize: 16, fontFamily: Fonts.semiBold }}>No bookings today</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

import { FlatList, Alert, ActivityIndicator } from 'react-native';
const { useState: useState2 } = require('react');
export default WalkInScreen;
