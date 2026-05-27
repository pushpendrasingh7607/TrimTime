import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { Colors, Fonts, Spacing, Radius } from '../../utils/theme';
import { notificationAPI } from '../../services/api';

const NOTIFICATION_ICONS = {
  appointment_confirmed: { icon: 'check-circle', color: Colors.success },
  appointment_cancelled: { icon: 'close-circle', color: Colors.error },
  appointment_reminder: { icon: 'clock-alert', color: Colors.warning },
  queue_update: { icon: 'format-list-numbered', color: Colors.info },
  your_turn_soon: { icon: 'bell-ring', color: Colors.accent },
  payment_success: { icon: 'cash-check', color: Colors.success },
  payment_refund: { icon: 'cash-refund', color: Colors.info },
  review_request: { icon: 'star', color: Colors.gold },
  promotion: { icon: 'tag', color: Colors.accent },
  system: { icon: 'information', color: Colors.dark.textMuted }
};

const NotificationsScreen = ({ navigation }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { loadNotifications(); }, []);

  const loadNotifications = async () => {
    try {
      const { data } = await notificationAPI.getAll({ limit: 50 });
      setNotifications(data.data.notifications);
      setUnreadCount(data.data.unreadCount);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const onRefresh = async () => { setRefreshing(true); await loadNotifications(); setRefreshing(false); };

  const handleMarkAllRead = async () => {
    try {
      await notificationAPI.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {}
  };

  const handleMarkRead = async (id) => {
    try {
      await notificationAPI.markRead(id);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch {}
  };

  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  const renderItem = ({ item }) => {
    const iconData = NOTIFICATION_ICONS[item.type] || NOTIFICATION_ICONS.system;
    return (
      <TouchableOpacity
        style={[styles.notifItem, !item.isRead && styles.notifItemUnread]}
        onPress={() => { if (!item.isRead) handleMarkRead(item._id); }}
        activeOpacity={0.75}
      >
        <View style={[styles.notifIcon, { backgroundColor: iconData.color + '20' }]}>
          <Icon name={iconData.icon} size={22} color={iconData.color} />
        </View>
        <View style={styles.notifContent}>
          <Text style={styles.notifTitle}>{item.title}</Text>
          <Text style={styles.notifBody} numberOfLines={2}>{item.body}</Text>
          <Text style={styles.notifTime}>{timeAgo(item.createdAt)}</Text>
        </View>
        {!item.isRead && <View style={styles.unreadDot} />}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={24} color={Colors.white} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Notifications</Text>
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={handleMarkAllRead}>
            <Text style={styles.markAllRead}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </LinearGradient>

      <FlatList
        data={notifications}
        keyExtractor={n => n._id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Icon name="bell-sleep-outline" size={60} color={Colors.dark.textMuted} />
            <Text style={styles.emptyTitle}>No Notifications</Text>
            <Text style={styles.emptySubtitle}>You're all caught up!</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 50, paddingBottom: Spacing.md, paddingHorizontal: Spacing.md
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle: { color: Colors.white, fontSize: 18, fontFamily: Fonts.bold },
  unreadBadge: {
    backgroundColor: Colors.accent, borderRadius: Radius.round,
    minWidth: 20, height: 20, paddingHorizontal: 5, justifyContent: 'center', alignItems: 'center'
  },
  unreadBadgeText: { color: Colors.white, fontSize: 11, fontFamily: Fonts.bold },
  markAllRead: { color: Colors.accent, fontSize: 13, fontFamily: Fonts.medium },
  list: { padding: Spacing.sm },
  notifItem: {
    flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm,
    padding: Spacing.md, borderRadius: Radius.md, marginBottom: 4,
    backgroundColor: Colors.dark.card, borderWidth: 1, borderColor: Colors.dark.cardBorder,
    position: 'relative'
  },
  notifItemUnread: { backgroundColor: Colors.accent + '08', borderColor: Colors.accent + '30' },
  notifIcon: {
    width: 44, height: 44, borderRadius: 22,
    justifyContent: 'center', alignItems: 'center', flexShrink: 0
  },
  notifContent: { flex: 1 },
  notifTitle: { color: Colors.white, fontSize: 14, fontFamily: Fonts.semiBold, marginBottom: 3 },
  notifBody: { color: Colors.dark.textSecondary, fontSize: 13, lineHeight: 18, marginBottom: 5 },
  notifTime: { color: Colors.dark.textMuted, fontSize: 11 },
  unreadDot: {
    position: 'absolute', top: 14, right: 14,
    width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.accent
  },
  emptyState: { alignItems: 'center', paddingTop: 100, gap: Spacing.md },
  emptyTitle: { color: Colors.white, fontSize: 18, fontFamily: Fonts.semiBold },
  emptySubtitle: { color: Colors.dark.textSecondary, fontSize: 14 }
});

export default NotificationsScreen;
