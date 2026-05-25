import { useState } from 'react';
import { TouchableOpacity, View, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { uploadImageUnsigned } from '@/lib/cloudinary';
import { colors } from '@/constants/colors';
import { spacing, radius } from '@/constants/spacing';
import { typography } from '@/constants/typography';

interface Props {
  currentUrl?: string | null;
  folder: 'cheflink/dishes' | 'cheflink/profiles' | 'cheflink/kitchens';
  size?: number;
  shape?: 'square' | 'circle';
  placeholder?: string;
  onUploaded: (url: string) => void;
}

export function ImagePickerButton({
  currentUrl,
  folder,
  size = 100,
  shape = 'square',
  placeholder = 'Add Photo',
  onUploaded,
}: Props) {
  const [uploading, setUploading] = useState(false);

  const pick = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Allow photo access to upload images.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: shape === 'circle' ? [1, 1] : [4, 3],
      quality: 0.8,
    });
    if (result.canceled || !result.assets[0]) return;

    setUploading(true);
    try {
      const url = await uploadImageUnsigned(result.assets[0].uri, folder);
      onUploaded(url);
    } catch (e: unknown) {
      Alert.alert('Upload failed', e instanceof Error ? e.message : 'Could not upload image. Try again.');
    } finally {
      setUploading(false);
    }
  };

  const borderRadius = shape === 'circle' ? size / 2 : radius.lg;

  return (
    <TouchableOpacity
      style={[s.container, { width: size, height: size, borderRadius }]}
      onPress={pick}
      disabled={uploading}
      activeOpacity={0.8}
    >
      {uploading ? (
        <ActivityIndicator color={colors.saffron} />
      ) : currentUrl ? (
        <>
          <Image source={{ uri: currentUrl }} style={[s.image, { borderRadius }]} contentFit="cover" />
          <View style={[s.editOverlay, { borderRadius }]}>
            <Ionicons name="camera" size={18} color="#fff" />
          </View>
        </>
      ) : (
        <View style={s.placeholder}>
          <Ionicons name="camera-outline" size={28} color={colors.textMuted} />
          <Text style={s.placeholderText}>{placeholder}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  container: {
    backgroundColor: colors.inputBg,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderStyle: 'dashed',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: { width: '100%', height: '100%' },
  editOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholder: { alignItems: 'center', gap: spacing.xs },
  placeholderText: {
    fontFamily: 'Inter-Medium',
    fontSize: typography.caption.fontSize,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
