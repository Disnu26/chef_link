import { View, Text, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { Image } from 'expo-image';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';
import type { Dish } from '@/types/database';

interface Props {
  dish: Dish;
  onToggle: (id: string, available: boolean) => void;
  onEdit?: (id: string) => void;
}

export function DishGridCard({ dish, onToggle, onEdit }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={() => onEdit?.(dish.id)} activeOpacity={0.85}>
      <Image source={{ uri: dish.image_url }} style={styles.image} contentFit="cover" />
      {!dish.is_available && <View style={styles.unavailOverlay}><Text style={styles.unavailText}>OFF</Text></View>}
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>{dish.name}</Text>
        <Text style={styles.price}>₹{dish.price}</Text>
        <View style={styles.footer}>
          <Text style={styles.orders}>{dish.order_count} orders</Text>
          <Switch
            value={dish.is_available}
            onValueChange={(v) => onToggle(dish.id, v)}
            trackColor={{ true: colors.saffron, false: colors.border }}
            thumbColor={colors.cardBg}
            style={styles.switch}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    backgroundColor: colors.cardBg,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: { width: '100%', height: 110 },
  unavailOverlay: {
    ...StyleSheet.absoluteFillObject,
    height: 110,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  unavailText: { fontFamily: 'Inter-Bold', fontSize: 16, color: '#fff', letterSpacing: 2 },
  body: { padding: spacing.sm, gap: 2 },
  name: { fontFamily: 'Inter-SemiBold', fontSize: typography.headingSm.fontSize, color: colors.charcoal },
  price: { fontFamily: 'Inter-Bold', fontSize: typography.headingMd.fontSize, color: colors.saffron },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  orders: { fontFamily: 'Inter-Regular', fontSize: typography.caption.fontSize, color: colors.textMuted },
  switch: { transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] },
});
