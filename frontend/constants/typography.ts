// Display: Playfair Display (serif) — dish names, chef names, hero text
// UI: Inter — all labels, buttons, body text
// Tamil: Noto Sans Tamil UI — when Tamil language selected

export const typography = {
  // Display (Playfair Display)
  displayLg:  { fontFamily: 'PlayfairDisplay-Bold',    fontSize: 30, lineHeight: 38 },  // was 28/36
  displayMd:  { fontFamily: 'PlayfairDisplay-Bold',    fontSize: 24, lineHeight: 30 },  // was 22/28
  displaySm:  { fontFamily: 'PlayfairDisplay-Regular', fontSize: 20, lineHeight: 26 },  // was 18/24

  // UI Headings (Inter)
  headingLg:  { fontFamily: 'Inter-SemiBold', fontSize: 18, lineHeight: 24 },           // unchanged
  headingMd:  { fontFamily: 'Inter-SemiBold', fontSize: 16, lineHeight: 22 },           // was 15/20
  headingSm:  { fontFamily: 'Inter-Medium',   fontSize: 14, lineHeight: 20 },           // was 13/18

  // Body (Inter)
  bodyLg:     { fontFamily: 'Inter-Regular',  fontSize: 16, lineHeight: 24 },           // was 15/22
  bodyMd:     { fontFamily: 'Inter-Regular',  fontSize: 14, lineHeight: 22 },           // was 13/20
  bodySm:     { fontFamily: 'Inter-Regular',  fontSize: 12, lineHeight: 18 },           // was 11/16

  // Utility
  label:      { fontFamily: 'Inter-Medium',   fontSize: 12, lineHeight: 16 },           // was 11/16
  caption:    { fontFamily: 'Inter-Regular',  fontSize: 11, lineHeight: 16 },           // was 10/14
  button:     { fontFamily: 'Inter-SemiBold', fontSize: 15, lineHeight: 15 },           // was 14/14
} as const;
