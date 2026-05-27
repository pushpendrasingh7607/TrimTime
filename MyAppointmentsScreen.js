import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, Alert, ActivityIndicator
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { Colors, Fonts, Spacing, Radius, Shadow } from '../../utils/theme';
import { appointmentAPI } from '../../services/api';

const STATUS_TABS = [
  { label: 'Upcoming', statuses: ['pending', 'confirmed', 'in_queue', 'in_service'] },
  { label: 'Completed', statuses: ['completed'] },
  { label: 'Cancelled', statuses: ['cancelled', 'no_show'] }
];

const getStatusStyle = (status) => {
  const map = {
    confirmed: { color: Colors.success, icon: 'check-circle', label: 'Confirmed' },
    pending: { color: Colors.warning, icon: 'clock-outline', label: 'Pending' },
    in_queue: { color: Colors.info, icon: 'format-list-numbered', label: 'In Queue' },
    in_service: { color: Colors.accent, icon: 'scissors-cutting', label: 'In Service' },
    completed: { color: Colors.success, icon: 'check-all', label: 'Completed' },
    cancelled: { color: Colors.error, icon: 'close-circle', label: 'Cancelled' },
    no_show: { color: Colors.error, icon: 'account-off', label: 'No Show' }
  };
  return map[status] || { color: Colors.dark.textMuted, icon: 'help-circle', label: status };
};

const AppointmentCard = ({ appointment, onCancel, onTrack, onReview }) => {
  const barber = appointment.barberId;
  const statusStyle = getStatusStyle(appointment.status);
  const isUpcoming = ['pending', 'confirmed', 'in_queue', 'in_service'].includes(appointment.status);
  const canReview = appointment.status === 'completed' && !appointment.review?.rating;

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.cardHeader}>
        <View style={styles.shopInfo}>
          <View style={styles.shopAvatar}>
            <Icon name="store" size={20} color={Colors.accent} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.shopName} numberOfLines={1}>{barber?.shopName || 'Barber Shop'}</Text>
            <Text style={styles.shopCity}>{barber?.address?.city}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusStyle.color + '20' }]}>
            <Icon name={statusStyle.icon} size={13} color={statusStyle.color} />
            <Text style={[styles.statusText, { color: statusStyle.color }]}>{statusStyle.label}</Text>
          </View>
        </View>
      </View>

      <View style={styles.cardDivider} />

      {/* Details */}
      <View style={styles.cardBody}>
        <View style={styles.detailRow}>
          <Icon name="scissors-cutting" size={15} color={Colors.dark.textMuted} />
          <Text style={styles.detailLabel}>Service</Text>
          <Text style={styles.detailValue}>{appointment.service?.name}</Text>
        </View>
        <View style={styles.detailRow}>
          <Icon name="calendar" size={15} color={Colors.dark.textMuted} />
          <Text style={styles.detailLabel}>Date</Text>
          <Text style={styles.detailValue}>{new Date(appointment.appointmentDate).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</Text>
        </View>
        <View style={styles.detailRow}>
          <Icon name="clock-outline" size={15} color={Colors.dark.textMuted} />
          <Text style={styles.detailLabel}>Time</Text>
          <Text style={styles.detailValue}>{appointment.timeSlot?.start}</Text>
        </View>
        <View style={styles.detailRow}>
          <Icon name="ticket-outline" size={15} color={Colors.dark.textMuted} />
          <Text style={styles.detailLabel}>Token</Text>
          <Text style={styles.detailValue}>#{appointment.tokenNumber}</Text>
        </View>
        <View style={styles.detailRow}>
          <Icon name="cash" size={15} color={Colors.dark.textMuted} />
          <Text style={styles.detailLabel}>Amount</Text>
          <Text style={[styles.detailValue, { color: Colors.gold, fontFamily: Fonts.bold }]}>₹{appointment.service?.price}</Text>
        </View>
      </View>

      {/* Payment Badge */}
      <View style={[styles.paymentBadge, {
        backgroundColor: appointment.payment?.status === 'paid' ? Colors.success + '15' : Colors.warning + '15'
      }]}>
        <Icon
          name={appointment.payment?.status === 'paid' ? 'check-circle' : 'cash'}
          size={13}
          color={appointment.payment?.status === 'paid' ? Colors.success : Colors.warning}
        />
        <Text style={{ color: appointment.payment?.status === 'paid' ? Colors.success : Colors.warning, fontSize: 12, fontFamily: Fonts.medium }}>
          {appointment.payment?.status === 'paid' ? 'Paid Online' : 'Pay at Shop'}
        </Text>
      </View>

      {/* Actions */}
      {(isUpcoming || canReview) && (
        <View style={styles.cardActions}>
          {isUpcoming && (
            <>
              <TouchableOpacity
                style={styles.trackBtn}
                onPress={() => onTrack(appointment)}
              >
                <Icon name="map-marker-radius" size={16} color={Colors.info} />
                <Text style={styles.trackBtnText}>Track Queue</Text>
              </TouchableOpacity>
              {['pending', 'confirmed'].includes(appointment.status) && (
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => onCancel(appointment._id)}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
              )}
            </>
          )}
          {canReview && (
            <TouchableOpacity style={styles.reviewBtn} onPress={() => onReview(appointment)}>
              <Icon name="star" size={16} color={Colors.gold} />
              <Text style={styles.reviewBtnText}>Leave Review</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
};

const MyAppointmentsScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { loadAppointments(); }, []);

  const loadAppointments = async () => {
    try {
      const { data } = await appointmentAPI.getMyAppointments({ limit: 50 });
      setAppointments(data.data.appointments);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const onRefresh = async () => { setRefreshing(true); await loadAppointments(); setRefreshing(false); };

  const handleCancel = (id) => {
    Alert.alert('Cancel Appointment', 'Are you sure you want to cancel?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes, Cancel', style: 'destructive',
        onPress: async () => {
          try {
            await appointmentAPI.cancel(id, 'Customer requested cancellation');
            loadAppointments();
          } catch { Alert.alert('Error', 'Could not cancel appointment'); }
        }
      }
    ]);
  };

  const handleTrack = (appointment) => {
    navigation.navigate('QueueTrack', {
      barberId: appointment.barberId?._id,
      barberName: appointment.barberId?.shopName,
      appointment
    });
  };

  const handleReview = (appointment) => {
    navigation.navigate('Review', { appointment });
  };

  const filteredAppointments = appointments.filter(a =>
    STATUS_TABS[activeTab].statuses.includes(a.status)
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <Text style={styles.headerTitle}>My Appointments</Text>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabs}>
        {STATUS_TABS.map((tab, idx) => (
          <TouchableOpacity
            key={idx}
            style={[styles.tab, activeTab === idx && styles.tabActive]}
            onPress={() => setActiveTab(idx)}
          >
            <Text style={[styles.tabText, activeTab === idx && styles.tabTextActive]}>{tab.label}</Text>
            <View style={[styles.tabCount, activeTab === idx && styles.tabCountActive]}>
              <Text style={[styles.tabCountText, activeTab === idx && { color: Colors.accent }]}>
                {appointments.filter(a => tab.statuses.includes(a.status)).length}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.accent} style={{ marginTop: 60 }} />
      ) : (
        <FlatList
          data={filteredAppointments}
          keyExtractor={a => a._id}
          renderItem={({ item }) => (
            <AppointmentCard
              appointment={item}
              onCancel={handleCancel}
              onTrack={handleTrack}
              onReview={handleReview}
            />
          )}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Icon name="calendar-blank-outline" size={60} color={Colors.dark.textMuted} />
              <Text style={styles.emptyTitle}>No {STATUS_TABS[activeTab].label} Appointments</Text>
              <Text style={styles.emptySubtitle}>
                {activeTab === 0 ? 'Book your first appointment!' : 'Nothing here yet'}
              </Text>
              {activeTab === 0 && (
                <TouchableOpacity
                  style={styles.bookNowBtn}
                  onPress={() => navigation.navigate('Search')}
                >
                  <LinearGradient colors={Colors.gradientAccent} style={styles.bookNowGradient}>
                    <Text style={styles.bookNowText}>Find a Barber</Text>
                  </LinearGradient>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: { paddingTop: 50, paddingBottom: Spacing.md, paddingHorizontal: Spacing.md },
  headerTitle: { color: Colors.white, fontSize: 22, fontFamily: Fonts.bold },
  tabs: {
    flexDirection: 'row', backgroundColor: Colors.dark.card,
    borderBottomWidth: 1, borderBottomColor: Colors.dark.divider
  },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 14 },
  tabActive: { borderBottomWidth: 2, borderBottomColor: Colors.accent },
  tabText: { color: Colors.dark.textMuted, fontSize: 13, fontFamily: Fonts.medium },
  tabTextActive: { color: Colors.accent, fontFamily: Fonts.semiBold },
  tabCount: { backgroundColor: Colors.dark.input, paddingHorizontal: 7, paddingVertical: 2, borderRadius: Radius.round },
  tabCountActive: { backgroundColor: Colors.accent + '20' },
  tabCountText: { color: Colors.dark.textMuted, fontSize: 11, fontFamily: Fonts.bold },
  list: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl },
  card: {
    backgroundColor: Colors.dark.card, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.dark.cardBorder, overflow: 'hidden', ...Shadow.sm
  },
  cardHeader: { padding: Spacing.md },
  shopInfo: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  shopAvatar: {
    width: 44, height: 44, borderRadius: Radius.md,
    backgroundColor: Colors.accent + '20', justifyContent: 'center', alignItems: 'center'
  },
  shopName: { color: Colors.white, fontSize: 15, fontFamily: Fonts.semiBold },
  shopCity: { color: Colors.dark.textMuted, fontSize: 12, marginTop: 1 },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radius.round
  },
  statusText: { fontSize: 11, fontFamily: Fonts.semiBold },
  cardDivider: { height: 1, backgroundColor: Colors.dark.divider, marginHorizontal: Spacing.md },
  cardBody: { padding: Spacing.md, gap: 8 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  detailLabel: { color: Colors.dark.textMuted, fontSize: 13, width: 70 },
  detailValue: { color: Colors.white, fontSize: 13, fontFamily: Fonts.medium, flex: 1 },
  paymentBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    marginHorizontal: Spacing.md, marginBottom: Spacing.sm,
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: Radius.round, alignSelf: 'flex-start'
  },
  cardActions: { flexDirection: 'row', gap: Spacing.sm, padding: Spacing.sm, paddingTop: 0 },
  trackBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: Colors.info + '15', borderRadius: Radius.md, paddingVertical: 10,
    borderWidth: 1, borderColor: Colors.info + '30'
  },
  trackBtnText: { color: Colors.info, fontSize: 13, fontFamily: Fonts.semiBold },
  cancelBtn: {
    paddingHorizontal: Spacing.md, paddingVertical: 10,
    backgroundColor: Colors.error + '15', borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.error + '30'
  },
  cancelBtnText: { color: Colors.error, fontSize: 13, fontFamily: Fonts.semiBold },
  reviewBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: Colors.gold + '15', borderRadius: Radius.md, paddingVertical: 10,
    borderWidth: 1, borderColor: Colors.gold + '30'
  },
  reviewBtnText: { color: Colors.gold, fontSize: 13, fontFamily: Fonts.semiBold },
  emptyState: { alignItems: 'center', paddingTop: 80, gap: Spacing.md },
  emptyTitle: { color: Colors.white, fontSize: 18, fontFamily: Fonts.semiBold },
  emptySubtitle: { color: Colors.dark.textSecondary, fontSize: 14 },
  bookNowBtn: { marginTop: Spacing.sm, borderRadius: Radius.md, overflow: 'hidden' },
  bookNowGradient: { paddingHorizontal: Spacing.xl, paddingVertical: 12 },
  bookNowText: { color: Colors.white, fontFamily: Fonts.semiBold, fontSize: 15 }
});

export default MyAppointmentsScreen;
