import { create } from 'zustand';

type RadiusOption = 10 | 30 | 50;

interface LocationState {
  latitude: number | null;
  longitude: number | null;
  locationText: string;
  radiusKm: RadiusOption;
  hasPermission: boolean;
  setLocation: (lat: number, lng: number, text: string) => void;
  setRadius: (km: RadiusOption) => void;
  setPermission: (granted: boolean) => void;
  // Fallback: Chennai centre when permission denied
  useChennaiDefault: () => void;
}

const CHENNAI_LAT = 13.0827;
const CHENNAI_LNG = 80.2707;

export const useLocationStore = create<LocationState>((set) => ({
  latitude: null,
  longitude: null,
  locationText: 'Chennai',
  radiusKm: 50,
  hasPermission: false,
  setLocation: (latitude, longitude, locationText) =>
    set({ latitude, longitude, locationText, hasPermission: true }),
  setRadius: (radiusKm) => set({ radiusKm }),
  setPermission: (hasPermission) => set({ hasPermission }),
  useChennaiDefault: () =>
    set({
      latitude: CHENNAI_LAT,
      longitude: CHENNAI_LNG,
      locationText: 'Chennai',
      hasPermission: false,
    }),
}));
