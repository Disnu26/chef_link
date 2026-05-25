import { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';
import { useOrder } from '@/hooks/useOrders';
import { useSubmitReview } from '@/hooks/useReviews';
import { colors } from '@/constants/colors';
import { spacing as sp, radius as r } from '@/constants/spacing';
import { typography } from '@/constants/typography';

const TAGS = [
  'Great flavour', 'On time', 'Clean packaging',
  'Generous portions', 'Authentic taste', 'Fresh ingredients',
  'Would order again', 'Excellent value',
];

export default function ReviewScreen() {
  const { id: orderId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const { data: order } = useOrder(orderId ?? null);
  const { mutateAsync: submitReview, isPending } = useSubmitReview();

  const [rating, setRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [comment, setComment] = useState('');

  const toggleTag = (t: string) =>
    setSelectedTags((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]);

  const handleSubmit = async () => {
    if (!order || !user?.id || rating === 0) return;
    try {
      await submitReview({
        orderId: order.id,
        chefId: order.chef_id,
        customerId: user.id,
        rating,
        tags: selectedTags,
        comment: comment.trim(),
      });
      Alert.alert('Thank you!', 'Your review has been submitted.', [
        { text: 'OK', onPress: () => router.replace(`/(customer)/orders/${order.id}`) },
      ]);
    } catch (e: unknown) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Could not submit review.');
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={colors.charcoal} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Leave a Review</Text>
          <View style={{ width: 22 }} />
        </View>

        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
          <Text style={s.chefName}>{order?.chef_name ?? 'Chef'}</Text>
          <Text style={s.prompt}>How was your experience?</Text>

          {/* Star picker */}
          <View style={s.stars}>
            {[1, 2, 3, 4, 5].map((n) => (
              <TouchableOpacity key={n} onPress={() => setRating(n)} activeOpacity={0.7}>
                <Ionicons
                  name={n <= rating ? 'star' : 'star-outline'}
                  size={44}
                  color={n <= rating ? colors.saffron : colors.border}
                />
              </TouchableOpacity>
            ))}
          </View>
          {rating > 0 && (
            <Text style={s.ratingLabel}>
              {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent!'][rating]}
            </Text>
          )}

          {/* Tags */}
          <Text style={s.sectionTitle}>What stood out?</Text>
          <View style={s.tags}>
            {TAGS.map((t) => {
              const on = selectedTags.includes(t);
              return (
                <TouchableOpacity
                  key={t}
                  style={[s.tag, on && s.tagOn]}
                  onPress={() => toggleTag(t)}
                >
                  <Text style={[s.tagText, on && s.tagTextOn]}>{t}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Comment */}
          <Text style={s.sectionTitle}>Add a comment <Text style={s.optional}>(optional)</Text></Text>
          <TextInput
            style={[s.input, s.multiline]}
            value={comment}
            onChangeText={setComment}
            placeholder="Tell the chef what you loved…"
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={4}
          />
        </ScrollView>

        <View style={s.footer}>
          <TouchableOpacity
            style={[s.submitBtn, (rating === 0 || isPending) && s.submitBtnDisabled]}
            onPress={handleSubmit}
            disabled={rating === 0 || isPending}
          >
            {isPending
              ? <ActivityIndicator color="#fff" />
              : <Text style={s.submitText}>Submit Review</Text>}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: sp.xl, paddingVertical: sp.md,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  headerTitle: { fontFamily: 'Inter-SemiBold', fontSize: typography.headingMd.fontSize, color: colors.charcoal },
  scroll: { paddingHorizontal: sp.xl, paddingTop: sp.lg, paddingBottom: sp.xxxl, gap: sp.md, alignItems: 'center' },
  chefName: { fontFamily: 'PlayfairDisplay-Bold', fontSize: typography.displaySm.fontSize, color: colors.charcoal },
  prompt: { fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary },
  stars: { flexDirection: 'row', gap: sp.sm, marginVertical: sp.sm },
  ratingLabel: { fontFamily: 'Inter-SemiBold', fontSize: typography.headingMd.fontSize, color: colors.saffron },
  sectionTitle: { fontFamily: 'Inter-SemiBold', fontSize: typography.headingMd.fontSize, color: colors.charcoal, alignSelf: 'flex-start', marginTop: sp.sm },
  optional: { fontFamily: 'Inter-Regular', color: colors.textMuted },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: sp.sm, alignSelf: 'flex-start' },
  tag: {
    paddingHorizontal: sp.md, paddingVertical: sp.sm,
    borderRadius: r.full, borderWidth: 1.5,
    borderColor: colors.border, backgroundColor: colors.cardBg,
  },
  tagOn: { borderColor: colors.saffron, backgroundColor: colors.saffronLight },
  tagText: { fontFamily: 'Inter-Medium', fontSize: typography.bodyMd.fontSize, color: colors.textSecondary },
  tagTextOn: { color: colors.saffronDark },
  input: {
    alignSelf: 'stretch', backgroundColor: colors.inputBg, borderRadius: r.md,
    paddingHorizontal: sp.md, paddingVertical: sp.md,
    fontFamily: 'Inter-Regular', fontSize: typography.bodyMd.fontSize,
    color: colors.charcoal, borderWidth: 1, borderColor: colors.border,
  },
  multiline: { height: 100, textAlignVertical: 'top' },
  footer: { paddingHorizontal: sp.xl, paddingBottom: sp.xxxl, paddingTop: sp.md },
  submitBtn: { backgroundColor: colors.saffron, paddingVertical: sp.md, borderRadius: r.lg, alignItems: 'center' },
  submitBtnDisabled: { opacity: 0.4 },
  submitText: { fontFamily: 'Inter-SemiBold', fontSize: typography.button.fontSize, color: '#fff' },
});
