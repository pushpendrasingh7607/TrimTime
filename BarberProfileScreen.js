import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Dimensions, ActivityIndicator, Share
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import FastImage from 'react-native-fast-image';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { Colors, Fonts, Spacing, Radius, Shadow } from '../../utils/theme';
import { barberAPI, reviewAPI } from '../../services/api';

const { width } = Dimensions.get('window');

const BarberProfileScreen = ({ route, navigation }) => {
  const { barberId } = route.params;
  const [barber, setBarber] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [liveQueue, setLiveQueue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('services');

  useEffect(() => {
    loadBarber();
    loadReviews();
  }, []);

  const loadBarber = async () => {
    try {
      const { data } = await barberAPI.getProfile(barberId);
      setBarber(data.data.barber);
      setLiveQueue(data.data.liveQueue);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadReviews = async () => {
    try {
      const { data } = await reviewAPI.getBarberReviews(barberId);
      setReviews(data.data.reviews || []);
    } catch {}
  };

  const handleShare = async () => {
    await Share.share({ message: `Book your appointment at ${barber?.shopName} on TrimTime!` });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  const isOpen = liveQueue?.isAccepting && !barber?.isOnBreak;

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Cover */}
        <View style={styles.coverContainer}>
          <FastImage
            source={{ uri: barber?.coverImage || barber?.images?.[0] || `https://picsum.photos/seed/${barberId}/800/400` }}
            style={styles.coverImage}
            resizeMode={FastImage.resizeMode.cover}
          />
          <LinearGradient colors={['transparent', Colors.dark.background]} style={styles.coverGradient} />

          {/* Header buttons */}
          <View style={styles.coverActions}>
            <TouchableOpacity style={styles.coverBtn} onPress={() => navigation.goBack()}>
              <Icon name="arrow-left" size={22} color={Colors.white} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.coverBtn} onPress={handleShare}>
              <Icon name="share-variant" size={22} color={Colors.white} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Shop Info */}
        <View style={styles.shopInfo}>
          <View style={styles.shopHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.shopName}>{barber?.shopName}</Text>
              <View style={styles.addressRow}>
                <Icon name="map-marker" size={14} color={Colors.dark.textMuted} />
                <Text style={styles.addressText}>{barber?.address?.fullAddress || barber?.address?.city}</Text>
              </View>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: isOpen ? Colors.success + '20' : Colors.warning + '20' }]}>
              <View style={[styles.statusDot, { backgroundColor: isOpen ? Colors.success : Colors.warning }]} />
              <Text style={[styles.statusText, { color: isOpen ? Colors.success : Colors.warning }]}>
                {isOpen ? 'Open' : barber?.isOnBreak ? 'On Break' : 'Busy'}
              </Text>
            </View>
          </View>

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Icon name="star" size={16} color={Colors.gold} />
              <Text style={styles.statValue}>{barber?.ratings?.average?.toFixed(1) || '4.5'}</Text>
              <Text style={styles.statLabel}>{barber?.ratings?.count || 0} reviews</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Icon name="clock-outline" size={16} color={Colors.accent} />
              <Text style={styles.statValue}>{liveQueue?.waiting || 0}</Text>
              <Text style={styles.statLabel}>in queue</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Icon name="timer-outline" size={16} color={Colors.info} />
              <Text style={styles.statValue}>{liveQueue?.estimatedWait || 0}m</Text>
              <Text style={styles.statLabel}>est. wait</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Icon name="calendar-check" size={16} color={Colors.success} />
              <Text style={styles.statValue}>{barber?.totalBookings || 0}</Text>
              <Text style={styles.statLabel}>bookings</Text>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.quickAction}>
              <Icon name="phone" size={20} color={Colors.accent} />
              <Text style={styles.quickActionText}>Call</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => navigation.navigate('QueueTrack', { barberId, barberName: barber?.shopName })}
            >
              <Icon name="format-list-numbered" size={20} color={Colors.info} />
              <Text style={styles.quickActionText}>Live Queue</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickAction}>
              <Icon name="map-search" size={20} color={Colors.success} />
              <Text style={styles.quickActionText}>Directions</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {['services', 'photos', 'reviews', 'hours'].map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab Content */}
        <View style={styles.tabContent}>
          {/* Services */}
          {activeTab === 'services' && (
            <View style={{ gap: Spacing.sm }}>
              {barber?.services?.filter(s => s.isActive).map(service => (
                <View key={service._id} style={styles.serviceCard}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.serviceName}>{service.name}</Text>
                    {service.description && <Text style={styles.serviceDesc}>{service.description}</Text>}
                    <View style={styles.serviceMeta}>
                      <Icon name="clock-outline" size={13} color={Colors.dark.textMuted} />
                      <Text style={styles.serviceMetaText}>{service.duration} min</Text>
                    </View>
                  </View>
                  <Text style={styles.servicePrice}>₹{service.price}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Photos */}
          {activeTab === 'photos' && (
            <View style={styles.photosGrid}>
              {(barber?.images?.length > 0 ? barber.images : [1,2,3,4]).map((img, i) => (
                <FastImage
                  key={i}
                  source={{ uri: typeof img === 'string' ? img : `https://picsum.photos/seed/${barberId}${i}/300/300` }}
                  style={styles.photoItem}
                  resizeMode={FastImage.resizeMode.cover}
                />
              ))}
            </View>
          )}

          {/* Reviews */}
          {activeTab === 'reviews' && (
            <View style={{ gap: Spacing.sm }}>
              {reviews.length === 0 ? (
                <View style={styles.emptyTab}>
                  <Icon name="star-outline" size={40} color={Colors.dark.textMuted} />
                  <Text style={styles.emptyTabText}>No reviews yet</Text>
                </View>
              ) : reviews.map((review, i) => (
                <View key={i} style={styles.reviewCard}>
                  <View style={styles.reviewHeader}>
                    <View style={styles.reviewAvatar}>
                      <Text style={styles.reviewAvatarText}>{review.customerId?.name?.[0] || '?'}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.reviewerName}>{review.customerId?.name || 'Customer'}</Text>
                      <View style={styles.stars}>
                        {[1,2,3,4,5].map(s => (
                          <Icon key={s} name="star" size={12} color={s <= review.review?.rating ? Colors.gold : Colors.dark.textMuted} />
                        ))}
                      </View>
                    </View>
                    <Text style={styles.reviewDate}>{new Date(review.review?.createdAt).toLocaleDateString()}</Text>
                  </View>
                  {review.review?.comment && (
                    <Text style={styles.reviewComment}>{review.review.comment}</Text>
                  )}
                  <Text style={styles.reviewService}>{review.service?.name}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Hours */}
          {activeTab === 'hours' && (
            <View style={{ gap: 8 }}>
              {barber?.workingHours?.map(day => (
                <View key={day.day} style={styles.hourRow}>
                  <Text style={[styles.dayName, !day.isOpen && { color: Colors.dark.textMuted }]}>
                    {day.day.charAt(0).toUpperCase() + day.day.slice(1)}
                  </Text>
                  {day.isOpen
                    ? <Text style={styles.hourTime}>{day.openTime} – {day.closeTime}</Text>
                    : <Text style={styles.dayClosed}>Closed</Text>
                  }
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Book Button */}
      <View style={styles.bookBar}>
        <View>
          <Text style={styles.bookBarLabel}>Starting from</Text>
          <Text style={styles.bookBarPrice}>₹{Math.min(...(barber?.services?.map(s => s.price) || [0]))}</Text>
        </View>
        <TouchableOpacity
          style={styles.bookBtn}
          onPress={() => navigation.navigate('Booking', { barberId, barber })}
          disabled={!isOpen}
        >
          <LinearGradient
            colors={isOpen ? Colors.gradientAccent : [Colors.dark.input, Colors.dark.input]}
            style={styles.bookBtnGradient}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          >
            <Icon name="calendar-plus" size={20} color={isOpen ? Colors.white : Colors.dark.textMuted} />
            <Text style={[styles.bookBtnText, !isOpen && { color: Colors.dark.textMuted }]}>
              {isOpen ? 'Book Now' : 'Unavailable'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.dark.background },
  coverContainer: { height: 240, position: 'relative' },
  coverImage: { width: '100%', height: '100%' },
  coverGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 80 },
  coverActions: {
    position: 'absolute', top: 50, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: Spacing.md
  },
  coverBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center'
  },
  shopInfo: { padding: Spacing.md, gap: Spacing.md },
  shopHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  shopName: { color: Colors.white, fontSize: 22, fontFamily: Fonts.bold },
  addressRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  addressText: { color: Colors.dark.textMuted, fontSize: 13, flex: 1 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: Radius.round },
  statusDot: { width: 7, height: 7, borderRadius: 3.5 },
  statusText: { fontSize: 12, fontFamily: Fonts.semiBold },
  statsRow: { flexDirection: 'row', backgroundColor: Colors.dark.card, borderRadius: Radius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.dark.cardBorder },
  statItem: { flex: 1, alignItems: 'center', gap: 3 },
  statValue: { color: Colors.white, fontSize: 15, fontFamily: Fonts.bold },
  statLabel: { color: Colors.dark.textMuted, fontSize: 10 },
  statDivider: { width: 1, backgroundColor: Colors.dark.divider },
  quickActions: { flexDirection: 'row', gap: Spacing.sm },
  quickAction: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: Colors.dark.card, borderRadius: Radius.md, paddingVertical: 10,
    borderWidth: 1, borderColor: Colors.dark.cardBorder
  },
  quickActionText: { color: Colors.white, fontSize: 13, fontFamily: Fonts.medium },
  tabs: {
    flexDirection: 'row', backgroundColor: Colors.dark.card,
    borderBottomWidth: 1, borderBottomColor: Colors.dark.divider
  },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: Colors.accent },
  tabText: { color: Colors.dark.textMuted, fontSize: 13, fontFamily: Fonts.medium },
  tabTextActive: { color: Colors.accent, fontFamily: Fonts.semiBold },
  tabContent: { padding: Spacing.md, paddingBottom: 100 },
  serviceCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.dark.card, borderRadius: Radius.md,
    padding: Spacing.md, borderWidth: 1, borderColor: Colors.dark.cardBorder
  },
  serviceName: { color: Colors.white, fontSize: 15, fontFamily: Fonts.semiBold },
  serviceDesc: { color: Colors.dark.textSecondary, fontSize: 12, marginTop: 2 },
  serviceMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  serviceMetaText: { color: Colors.dark.textMuted, fontSize: 12 },
  servicePrice: { color: Colors.accent, fontSize: 20, fontFamily: Fonts.bold },
  photosGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  photoItem: { width: (width - Spacing.md * 2 - 8) / 3, height: (width - Spacing.md * 2 - 8) / 3, borderRadius: Radius.sm },
  reviewCard: { backgroundColor: Colors.dark.card, borderRadius: Radius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.dark.cardBorder, gap: 8 },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  reviewAvatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: Colors.accent + '30', justifyContent: 'center', alignItems: 'center' },
  reviewAvatarText: { color: Colors.accent, fontFamily: Fonts.bold },
  reviewerName: { color: Colors.white, fontSize: 14, fontFamily: Fonts.semiBold },
  stars: { flexDirection: 'row', gap: 2 },
  reviewDate: { color: Colors.dark.textMuted, fontSize: 11 },
  reviewComment: { color: Colors.dark.textSecondary, fontSize: 13, lineHeight: 20 },
  reviewService: { color: Colors.dark.textMuted, fontSize: 11 },
  hourRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.dark.divider },
  dayName: { color: Colors.white, fontSize: 14, fontFamily: Fonts.medium, textTransform: 'capitalize', width: 100 },
  hourTime: { color: Colors.dark.textSecondary, fontSize: 14 },
  dayClosed: { color: Colors.error, fontSize: 14 },
  emptyTab: { alignItems: 'center', paddingVertical: Spacing.xl, gap: Spacing.md },
  emptyTabText: { color: Colors.dark.textSecondary, fontSize: 14 },
  bookBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: Spacing.md, backgroundColor: Colors.dark.card,
    borderTopWidth: 1, borderTopColor: Colors.dark.divider
  },
  bookBarLabel: { color: Colors.dark.textMuted, fontSize: 12 },
  bookBarPrice: { color: Colors.white, fontSize: 22, fontFamily: Fonts.bold },
  bookBtn: { width: 160 },
  bookBtnGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, borderRadius: Radius.md, paddingVertical: 14
  },
  bookBtnText: { color: Colors.white, fontSize: 15, fontFamily: Fonts.semiBold }
});

export default BarberProfileScreen;
