// 8pt grid — all spacing must be a multiple of 4
export const spacing = {
  xs:   4,
  sm:   8,
  md:   12,
  base: 16,
  lg:   20,
  xl:   24,
  xxl:  32,
  xxxl: 48,
} as const;

export const minTouchTarget = 44;

export const radius = {
  sm:   6,
  md:   9,
  lg:   12,
  xl:   16,
  xxl:  24,   // bottom sheets, large modals
  full: 9999,
} as const;
