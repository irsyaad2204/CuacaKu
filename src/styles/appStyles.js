import { StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors';
import {
  LIGHT_THEME,
} from '../constants/themes';

import {
  useThemedStyles,
} from '../context/ThemeContext';
function createAppStyles(COLORS) {
  return StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
    gap: 14,
  },

  header: {
    height: 62,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },

  logo: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 10,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },

  sectionAction: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },

  weatherCard: {
    borderRadius: 16,
    padding: 19,
    overflow: 'hidden',
  },

  weatherDate: {
    fontSize: 11,
    color: '#E1F6FF',
  },

  weatherLocation: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
    marginTop: 5,
  },

  weatherMain: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    minHeight: 130,
  },

  temperature: {
    fontSize: 64,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: -3,
  },

  weatherCondition: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '500',
  },

  forecastTime: {
    color: '#DDF5FF',
    fontSize: 10,
    marginTop: 5,
  },

  weatherMetrics: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 71, 127, 0.22)',
    borderRadius: 12,
    paddingVertical: 17,
    paddingHorizontal: 5,
    marginTop: 17,
  },

  weatherMetric: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },

  metricValue: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },

  metricLabel: {
    fontSize: 10,
    color: '#D8F1FF',
    textAlign: 'center',
  },

  earthquakeCard: {
    backgroundColor: '#78CDE7',
    borderRadius: 16,
    padding: 12,
    gap: 10,
    overflow: 'hidden',
  },

  mapImage: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    backgroundColor: '#B6E5F2',
  },

  mapEmpty: {
    height: 170,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  mapEmptyText: {
    color: '#FFFFFF',
    fontSize: 12,
  },

  earthquakeMetrics: {
    flexDirection: 'row',
    backgroundColor: 'rgba(26, 100, 140, 0.30)',
    borderRadius: 10,
    paddingVertical: 15,
    paddingHorizontal: 3,
  },

  locationBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 15,
  },

  locationText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },

  orangeButton: {
    backgroundColor: COLORS.orange,
    borderRadius: 13,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  orangeButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 13,
  },

  hourList: {
    gap: 9,
    paddingVertical: 4,
  },

  hourCard: {
    width: 65,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    gap: 9,
  },

  activeHourCard: {
    backgroundColor: '#EAF4FF',
  },

  hourTime: {
    fontSize: 11,
    color: COLORS.muted,
  },

  hourTemperature: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },

  dailyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 13,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    elevation: 1,
  },

  dailyTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },

  dailySubtitle: {
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 5,
    lineHeight: 15,
  },

  dailyIcon: {
    flex: 1,
    alignItems: 'center',
  },

  quakeTabs: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  quakeTab: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'transparent',
  },

  activeQuakeTab: {
    borderColor: COLORS.primary,
    backgroundColor: '#F0F7FF',
  },

  quakeTabText: {
    fontSize: 12,
    color: COLORS.muted,
  },

  activeQuakeTabText: {
    color: COLORS.primary,
    fontWeight: '700',
  },

  quakeDetailCard: {
    borderRadius: 13,
    backgroundColor: COLORS.white,
    padding: 17,
    gap: 17,
    elevation: 1,
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  detailText: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
    lineHeight: 19,
  },

  magnitudeBadge: {
    backgroundColor: '#E7F3FF',
    padding: 13,
    borderRadius: 12,
  },

  magnitudeText: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primary,
  },

  menuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 14,
    borderRadius: 15,
    gap: 12,
  },

  menuIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: '#EDF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  bottomNavigation: {
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    paddingTop: 10,
    paddingBottom: 8,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  navIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  activeNavIcon: {
    backgroundColor: COLORS.primary,
  },

  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
  },

  errorBox: {
    backgroundColor: '#FFF0F0',
    borderRadius: 10,
    padding: 12,
  },

  errorText: {
    color: '#B83939',
    fontSize: 12,
  },

  mutedText: {
    color: COLORS.muted,
    fontSize: 12,
  },

  sourceText: {
    textAlign: 'center',
    fontSize: 10,
    color: COLORS.muted,
    marginVertical: 7,
    lineHeight: 16,
  },
});
}

export function useAppStyles() {
  return useThemedStyles(createAppStyles);
}

const styles = createAppStyles(LIGHT_THEME);

export default styles;