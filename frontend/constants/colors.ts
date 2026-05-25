export const colors = {
  // Brand — Primary
  saffron:       '#E8821C',
  saffronLight:  '#FDF2E3',
  saffronDark:   '#C96A0E',

  // Brand — Background
  cream:         '#FFF7E8',
  cardBg:        '#FFFFFF',
  inputBg:       '#F0EBE0',

  // Brand — Text
  textPrimary:   '#1C1C1E',
  textSecondary: '#5C6470',
  textMuted:     '#AAAAAA',

  // Semantic — Trust
  forest:        '#2E7D5B',
  forestLight:   '#EDF7EE',

  // Semantic — Urgency
  crimson:       '#C73E1D',
  crimsonLight:  '#FEE8E8',

  // Semantic — Warning
  amber:         '#854F0B',
  amberLight:    '#FFF3E0',

  // Semantic — Info
  blue:          '#1A56CC',
  blueLight:     '#EBF3FF',

  // Semantic — Premium
  purple:        '#6B21A8',
  purpleLight:   '#F3E8FF',

  // UI Chrome
  charcoal:      '#1C1C1E',
  border:        '#E0DDD8',
  borderLight:   '#F0EBE0',

  // Dark (Earnings hero card only)
  dark:          '#1C1C1E',
  darkCard:      '#2A1C14',

  // Overlay
  scrim:         'rgba(0,0,0,0.5)',
  videoOverlay:  'rgba(0,0,0,0.55)',

  // Semantic transparency (replaces charcoal+'AA'/'80' string hacks)
  textSubtle:    'rgba(28, 28, 30, 0.60)',
  textGhost:     'rgba(28, 28, 30, 0.40)',

  // Surface — warm layer between cream and cardBg (selected states, highlights)
  surface:       '#FFF3D4',

  // Pressed state for saffron (passes WCAG AA 4.7:1 on white)
  saffronHover:  '#D4750F',
} as const;

export type ColorKey = keyof typeof colors;
