/**
 * Brief 165 §2c/§2f — the one group-photo upload path, shared by the Details
 * sheet and the New message sheet: the same compressImage helper that
 * uploadMessageMedia uses, then uploadToR2Only into clbhouz-profile-images.
 * Resolves to the public URL; any failure throws, and callers show only the
 * fixed groupPhoto.failed copy (never server text).
 */
import { compressImage } from '@/uploads/imageCompression';
import { uploadToR2Only } from '@/utils/r2OnlyUpload';

export async function uploadGroupPhoto(file: File): Promise<string> {
  let toSend: File = file;
  try {
    const result = await compressImage(file);
    toSend = result.file;
  } catch {
    // As uploadMessageMedia: fall back to the original file.
  }
  const res = await uploadToR2Only(toSend, 'clbhouz-profile-images');
  if (!res.success || !res.publicUrl) throw new Error('group-photo-upload-failed');
  return res.publicUrl;
}
