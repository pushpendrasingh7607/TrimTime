import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl, Dimensions
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { BarChart } from 'react-native-chart-kit';

import { Colors, Fonts, Spacing, Radius } from '../../utils/theme';
import { barberAPI } from '../../services/api';

const { width } = Dimensions.get('window');

const BarberEarningsScreen = () => {
  const [earnings, setEarnings] = useState(null);
  const [weeklyData, setWeeklyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { loadEarnings(); }, []);

  const loadEarnings = async () => {
    try {
      const { data } = await barberAPI.getEarnings();
      setEarnings(data.data.summary);
      setWeeklyData(data.data.weeklyData || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const onRefresh = async () => { setRefreshing(true); await loadEarnings(); setRefreshing(false); };

  const chartData = {
    labels: weeklyData.map(d => d.day),
    datasets: [{ data: weeklyData.map(d => d.earnings || 0) }]
  };

  const chartConfig = {
    backgroundGradientFrom: Colors.dark.card,
    backgroundGradientTo: Colors.dark.card,
    color: (opacity = 1) => `rgba(233, 69, 96, ${opacity})`,
    labelColor: () => Colors.dark.textSecondary,
    barPercentage: 0.6,
    propsForLabels: { fontSize: 11 }
  };

  const summaryCards = [
    { label: "Today's Earnings", value: `₹${earnings?.today || 0}`, icon: 'cash', color: Colors.success },
    { label: 'This Week', value: `₹${earnings?.thisWeek || 0}`, icon: 'calendar-week', color: Colors.info },
    { label: 'This Month', value: `₹${earnings?.thisMonth || 0}`, icon: 'calendar-month', color: Colors.accent },
    { label: 'Total Earned', value: `₹${(earnings?.total || 0).toLocaleString()}`, icon: 'bank', color: Colors.gold }
  ];

  return (
    <View style={styles.container}>
      <LinearGradient colors={Colors.gradientPrimary} style={styles.header}>
        <Text style={styles.headerTitle}>Earnings Dashboard</Text>
        <Text style={styles.headerSubtitle}>Track your income</Text>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary Cards */}
        <View style={styles.summaryGrid}>
          {summaryCards.map((card, idx) => (
            <View key={idx} style={[styles.summaryCard, { borderTopColor: card.color }]}>
              <View style={[styles.summaryIcon, { backgroundColor: card.color + '20' }]}>
                <Icon name={card.icon} size={22} color={card.color} />
              </View>
              <Text style={styles.summaryValue}>{card.value}</Text>
              <Text style={styles.summaryLabel}>{card.label}</Text>
            </View>
          ))}
        </View>

        {/* Weekly Chart */}
        {weeklyData.length > 0 && (
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>This Week's Earnings</Text>
            <BarChart
              data={chartData}
              width={width - Spacing.md * 4}
              height={160}
              chartConfig={chartConfig}
              style={styles.chart}
              showValuesOnTopOfBars
              withInnerLines={false}
            />
          </View>
        )}

        {/* Weekly Breakdown */}
        <View style={styles.breakdownCard}>
          <Text style={styles.breakdownTitle}>Daily Breakdown</Text>
          {weeklyData.map((day, idx) => (
            <View key={idx} style={styles.breakdownRow}>
              <Text style={styles.breakdownDay}>{day.day}</Text>
              <Text style={styles.breakdownDate}>{day.date}</Text>
              <View style={styles.breakdownBar}>
                <View style={[styles.breakdownBarFill, {
                  width: `${Math.max(5, (day.earnings / Math.max(...weeklyData.map(d => d.earnings || 1))) * 100)}%`,
                  backgroundColor: Colors.accent
                }]} />
              </View>
              <View style={styles.breakdownValues}>
                <Text style={styles.breakdownEarning}>₹{day.earnings}</Text>
                <Text style={styles.breakdownCount}>{day.appointments} apts</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: { paddingTop: 50, paddingBottom: Spacing.md, paddingHorizontal: Spacing.md },
  headerTitle: { color: Colors.white, fontSize: 22, fontFamily: Fonts.bold },
  headerSubtitle: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 2 },
  content: { flex: 1 },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: Spacing.md, gap: Spacing.sm },
  summaryCard: {
    width: (width - Spacing.md * 2 - Spacing.sm) / 2,
    backgroundColor: Colors.dark.card, borderRadius: Radius.lg,
    padding: Spacing.md, gap: 8, borderTopWidth: 3,
    borderWidth: 1, borderColor: Colors.dark.cardBorder
  },
  summaryIcon: { width: 44, height: 44, borderRadius: Radius.sm, justifyContent: 'center', alignItems: 'center' },
  summaryValue: { color: Colors.white, fontSize: 20, fontFamily: Fonts.bold },
  summaryLabel: { color: Colors.dark.textMuted, fontSize: 12, fontFamily: Fonts.medium },
  chartCard: {
    backgroundColor: Colors.dark.card, marginHorizontal: Spacing.md,
    borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.md,
    borderWidth: 1, borderColor: Colors.dark.cardBorder
  },
  chartTitle: { color: Colors.white, fontSize: 15, fontFamily: Fonts.semiBold, marginBottom: Spacing.md },
  chart: { borderRadius: Radius.md },
  breakdownCard: {
    backgroundColor: Colors.dark.card, marginHorizontal: Spacing.md,
    borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.xl,
    borderWidth: 1, borderColor: Colors.dark.cardBorder
  },
  breakdownTitle: { color: Colors.white, fontSize: 15, fontFamily: Fonts.semiBold, marginBottom: Spacing.md },
  breakdownRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.dark.divider },
  breakdownDay: { color: Colors.white, fontSize: 13, fontFamily: Fonts.medium, width: 32 },
  breakdownDate: { color: Colors.dark.textMuted, fontSize: 11, width: 60 },
  breakdownBar: { flex: 1, height: 8, backgroundColor: Colors.dark.input, borderRadius: 4, overflow: 'hidden' },
  breakdownBarFill: { height: '100%', borderRadius: 4 },
  breakdownValues: { alignItems: 'flex-end', width: 70 },
  breakdownEarning: { color: Colors.white, fontSize: 13, fontFamily: Fonts.semiBold },
  breakdownCount: { color: Colors.dark.textMuted, fontSize: 10 }
});

export default BarberEarningsScreen;
