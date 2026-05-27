import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput,
  TouchableOpacity, ActivityIndicator, ScrollView
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import FastImage from 'react-native-fast-image';

import { Colors, Fonts, Spacing, Radius, Shadow } from '../../utils/theme';
import { barberAPI } from '../../services/api';

const FILTERS = [
  { label: 'All', value: '' },
  { label: 'Haircut', value: 'haircut' },
  { label: 'Beard', value: 'beard' },
  { label: 'Shave', value: 'shave' },
  { label: 'Color', value: 'color' },
  { label: 'Kids', value: 'kids' }
];

const SORT_OPTIONS = [
  { label: 'Nearby', value: 'nearby' },
  { label: 'Top Rated', value: 'rating' },
  { label: 'Available Now', value: 'available' }
];

const SearchScreen = ({ navigation }) => {
  const [query, setQuery] = useState('');
  const [barbers, setBarbers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState('');
  const [activeSort, setActiveSort] = useState('nearby');

  useEffect(() => {
    search();
  }, [activeFilter]);

  const search = async () => {
    try {
      setLoading(true);
      const params = {};
      if (activeFilter) params.service = activeFilter;
      if (activeSort === 'rating') params.rating = 4;
      const { data } = await barberAPI.getNearby(params);
      let results = data.data.barbers;

      if (query) {
        results = results.filter(b =>
          b.shopName?.toLowerCase().includes(query.toLowerCase()) ||
          b.address?.city?.toLowerCase().includes(query.toLowerCase())
        );
      }

      if (activeSort === 'available') {
        results = results.filter(b => b.liveData?.isAccepting && !b.liveData?.isOnBreak);
      }

      setBarbers(results);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const BarberListItem = ({ barber }) => {
    const isOpen = barber.liveData?.isAccepting && !barber.liveData?.isOnBreak;
    const waiting = barber.liveData?.waitingCount || 0;
    return (
      <TouchableOpacity
        style={styles.listItem}
        onPress={() => navigation.navigate('BarberProfile', { barberId: barber._id })}
        activeOpacity={0.85}
      >
        <FastImage
          source={{ uri: barber.coverImage || barber.images?.[0] || `https://picsum.photos/seed/${barber._id}/100/100` }}
          style={styles.listItemImage}
          resizeMode={FastImage.resizeMode.cover}
        />
        <View style={styles.listItemContent}>
          <View style={styles.listItemHeader}>
            <Text style={styles.listItemName} numberOfLines={1}>{barber.shopName}</Text>
            <View style={[styles.statusDot, { backgroundColor: isOpen ? Colors.success : Colors.warning }]} />
          </View>
          <Text style={styles.listItemCity}><Icon name="map-marker" size={12} color={Colors.dark.textMuted} /> {barber.address?.city}</Text>
          <View style={styles.listItemMeta}>
            <View style={styles.ratingBadge}>
              <Icon name="star" size={12} color={Colors.gold} />
              <Text style={styles.ratingText}>{barber.ratings?.average?.toFixed(1) || '4.5'}</Text>
              <Text style={styles.ratingCount}>({barber.ratings?.count || 0})</Text>
            </View>
            <View style={styles.queueBadge}>
              <Icon name="clock-outline" size={12} color={Colors.accent} />
              <Text style={styles.queueText}>{waiting > 0 ? `~${waiting * 30}m wait` : 'No wait'}</Text>
            </View>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {barber.services?.slice(0, 3).map((s, i) => (
              <Text key={i} style={styles.serviceChip}>{s.name} ₹{s.price}</Text>
            ))}
          </ScrollView>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <View style={styles.searchBar}>
          <Icon name="magnify" size={20} color={Colors.dark.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search barbers, services..."
            placeholderTextColor={Colors.dark.textMuted}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={search}
            returnKeyType="search"
            autoFocus
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => { setQuery(''); search(); }}>
              <Icon name="close" size={18} color={Colors.dark.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      {/* Filters */}
      <View style={styles.filtersSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {FILTERS.map(f => (
            <TouchableOpacity
              key={f.value}
              style={[styles.filterChip, activeFilter === f.value && styles.filterChipActive]}
              onPress={() => setActiveFilter(f.value)}
            >
              <Text style={[styles.filterText, activeFilter === f.value && styles.filterTextActive]}>{f.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sortFilters}>
          {SORT_OPTIONS.map(s => (
            <TouchableOpacity
              key={s.value}
              style={[styles.sortChip, activeSort === s.value && styles.sortChipActive]}
              onPress={() => setActiveSort(s.value)}
            >
              <Text style={[styles.sortText, activeSort === s.value && styles.sortTextActive]}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.accent} />
          <Text style={styles.loadingText}>Searching barbers...</Text>
        </View>
      ) : (
        <FlatList
          data={barbers}
          keyExtractor={b => b._id}
          renderItem={({ item }) => <BarberListItem barber={item} />}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <Text style={styles.resultsCount}>{barbers.length} barbers found</Text>
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Icon name="magnify-close" size={56} color={Colors.dark.textMuted} />
              <Text style={styles.emptyTitle}>No barbers found</Text>
              <Text style={styles.emptySubtitle}>Try different keywords or filters</Text>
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
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.dark.input, borderRadius: Radius.md,
    paddingHorizontal: Spacing.md, paddingVertical: 12, gap: Spacing.sm
  },
  searchInput: { flex: 1, color: Colors.white, fontSize: 15, fontFamily: Fonts.regular },
  filtersSection: { backgroundColor: Colors.dark.card, borderBottomWidth: 1, borderBottomColor: Colors.dark.divider },
  filters: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, gap: 8 },
  filterChip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: Radius.round,
    backgroundColor: Colors.dark.input, borderWidth: 1, borderColor: Colors.dark.inputBorder
  },
  filterChipActive: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  filterText: { color: Colors.dark.textSecondary, fontSize: 13, fontFamily: Fonts.medium },
  filterTextActive: { color: Colors.white },
  sortFilters: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm, gap: 8 },
  sortChip: {
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: Radius.round,
    borderWidth: 1, borderColor: Colors.dark.inputBorder
  },
  sortChipActive: { borderColor: Colors.info, backgroundColor: Colors.info + '15' },
  sortText: { color: Colors.dark.textMuted, fontSize: 12 },
  sortTextActive: { color: Colors.info, fontFamily: Fonts.medium },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.md },
  loadingText: { color: Colors.dark.textSecondary, fontSize: 14 },
  listContent: { padding: Spacing.md, gap: Spacing.sm },
  resultsCount: { color: Colors.dark.textMuted, fontSize: 13, marginBottom: Spacing.sm },
  listItem: {
    flexDirection: 'row', backgroundColor: Colors.dark.card, borderRadius: Radius.lg,
    overflow: 'hidden', borderWidth: 1, borderColor: Colors.dark.cardBorder, ...Shadow.sm
  },
  listItemImage: { width: 100, height: 110 },
  listItemContent: { flex: 1, padding: Spacing.sm, gap: 4 },
  listItemHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  listItemName: { color: Colors.white, fontSize: 14, fontFamily: Fonts.semiBold, flex: 1 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  listItemCity: { color: Colors.dark.textMuted, fontSize: 12 },
  listItemMeta: { flexDirection: 'row', gap: Spacing.md },
  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { color: Colors.gold, fontSize: 12, fontFamily: Fonts.semiBold },
  ratingCount: { color: Colors.dark.textMuted, fontSize: 11 },
  queueBadge: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  queueText: { color: Colors.accent, fontSize: 12 },
  serviceChip: {
    color: Colors.accent, fontSize: 11, fontFamily: Fonts.medium,
    backgroundColor: Colors.accent + '15', borderRadius: Radius.round,
    paddingHorizontal: 8, paddingVertical: 2, marginRight: 6
  },
  emptyState: { alignItems: 'center', paddingTop: 80, gap: Spacing.md },
  emptyTitle: { color: Colors.white, fontSize: 18, fontFamily: Fonts.semiBold },
  emptySubtitle: { color: Colors.dark.textSecondary, fontSize: 14 }
});

export default SearchScreen;
