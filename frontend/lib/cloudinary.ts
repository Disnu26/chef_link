import { supabase } from './supabase';

const CLOUD_NAME = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME!;
const API_KEY = process.env.EXPO_PUBLIC_CLOUDINARY_API_KEY!;
const UPLOAD_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET!;

// Cloudinary transformation presets
export const transforms = {
  dishCard:    'w_200,h_200,c_fill,q_auto,f_auto',
  chefProfile: 'w_400,h_400,c_fill,q_auto,f_auto',
  fullScreen:  'w_800,c_fill,q_auto,f_auto',
  upload:      'w_800,h_800,c_fill,q_auto,f_auto',
} as const;

export function buildCloudinaryUrl(baseUrl: string, transform: keyof typeof transforms): string {
  if (!baseUrl) return '';
  return baseUrl.replace('/upload/', `/upload/${transforms[transform]}/`);
}

// Unsigned upload — uses a Cloudinary upload preset (no Edge Function needed)
// Create the preset at: cloudinary.com → Settings → Upload → Upload presets → Add preset → Unsigned
export async function uploadImageUnsigned(
  imageUri: string,
  folder: 'cheflink/dishes' | 'cheflink/profiles' | 'cheflink/kitchens',
): Promise<string> {
  const formData = new FormData();
  formData.append('file', { uri: imageUri, type: 'image/jpeg', name: 'photo.jpg' } as any);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', folder);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: 'POST', body: formData },
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as any)?.error?.message ?? 'Cloudinary upload failed');
  }
  const json = await res.json();
  return json.secure_url as string;
}

export async function uploadImage(
  imageUri: string,
  folder: 'cheflink/dishes' | 'cheflink/profiles' | 'cheflink/kitchens',
  publicId: string,
): Promise<{ secure_url: string; public_id: string }> {
  // 1. Get signed URL from edge function
  const { data: signData, error } = await supabase.functions.invoke('cloudinary-sign', {
    body: { folder, public_id: publicId },
  });
  if (error) throw new Error('Failed to get Cloudinary signature');

  // 2. Upload directly to Cloudinary from device
  const formData = new FormData();
  formData.append('file', { uri: imageUri, type: 'image/jpeg', name: 'photo.jpg' } as any);
  formData.append('api_key', API_KEY);
  formData.append('timestamp', String(signData.timestamp));
  formData.append('signature', signData.signature);
  formData.append('folder', folder);
  formData.append('transformation', transforms.upload);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: 'POST', body: formData },
  );
  if (!res.ok) throw new Error('Cloudinary upload failed');
  return res.json();
}

export async function uploadVideo(
  videoUri: string,
  folder: 'cheflink/reels',
  publicId: string,
): Promise<{ secure_url: string; public_id: string }> {
  const { data: signData, error } = await supabase.functions.invoke('cloudinary-sign', {
    body: { folder, public_id: publicId },
  });
  if (error) throw new Error('Failed to get Cloudinary signature');

  const formData = new FormData();
  formData.append('file', { uri: videoUri, type: 'video/mp4', name: 'reel.mp4' } as any);
  formData.append('api_key', API_KEY);
  formData.append('timestamp', String(signData.timestamp));
  formData.append('signature', signData.signature);
  formData.append('folder', folder);
  formData.append('resource_type', 'video');

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`,
    { method: 'POST', body: formData },
  );
  if (!res.ok) throw new Error('Cloudinary video upload failed');
  return res.json();
}
