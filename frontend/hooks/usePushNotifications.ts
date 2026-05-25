import { useEffect } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { supabase } from '@/lib/supabase';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function registerToken(userId: string) {
  if (Platform.OS === 'web') return;

  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;
  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') return;

  try {
    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
    const { data: token } = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined,
    );
    await (supabase.from('push_tokens') as any).upsert(
      { user_id: userId, token, platform: Platform.OS },
      { onConflict: 'user_id,token' },
    );
  } catch {
    // Non-fatal — push notifications are a nice-to-have
  }
}

export function usePushNotifications(userId: string | null) {
  useEffect(() => {
    if (!userId) return;
    registerToken(userId);
  }, [userId]);
}

export async function sendPushToUser(
  userId: string,
  title: string,
  body: string,
) {
  try {
    await supabase.functions.invoke('send-push', {
      body: { userId, title, body },
    });
  } catch {
    // Non-fatal
  }
}
