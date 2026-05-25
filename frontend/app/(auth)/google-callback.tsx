import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '@/constants/colors';

export default function GoogleCallback() {
  const router = useRouter();
  useEffect(() => { router.replace('/(auth)/splash'); }, []);
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.cream }}>
      <ActivityIndicator color={colors.saffron} />
    </View>
  );
}
