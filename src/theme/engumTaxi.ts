export const EngumTheme = {
  colors: {
    // Sampled directly from EngumTaxi logo
    primary: '#039640',
    primaryDark: '#027A34',
    primaryDeep: '#1A232C',
    primaryLight: '#18B85A',
    primarySoft: '#EAF8F0',
    primaryMuted: '#C5EBD4',

    background: '#F7FAF8',
    surface: '#FFFFFF',
    surfaceAlt: '#EEF3F0',
    border: '#DCE5DF',
    borderStrong: '#C2CFC7',

    text: '#1A232C',
    textSecondary: '#43505C',
    textMuted: '#657380',
    textInverse: '#FFFFFF',

    // Taxi roof sign gold accent
    amber: '#F0BA09',
    amberSoft: '#FEF7DB',
    danger: '#DC2626',
    dangerSoft: '#FEE2E2',
    info: '#0284C7',
    infoSoft: '#E0F2FE',
    pink: '#DB2777',
    pinkSoft: '#FCE7F3',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 22,
    pill: 999,
  },
  shadow: {
    card: {
      shadowColor: '#1A232C',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 4,
    },
    floating: {
      shadowColor: '#1A232C',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.16,
      shadowRadius: 16,
      elevation: 8,
    },
  },
} as const;
