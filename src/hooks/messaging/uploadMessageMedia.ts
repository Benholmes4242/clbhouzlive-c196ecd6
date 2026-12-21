import { supabase } from '@/integrations/supabase/client';
import { compressImage } from '@/uploads/imageCompression';
import { getImageDimensions } from '@/utils/imageDimensions';
import type { MessageAttachment } from '@/types/messaging';
import { MessageVideoTooLargeError, isVideoTooLarge, makeVideoPoster, readVideoMeta, videoExtFromMime } from './messageVideo';

function makeUuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function extFromMime(mime: string): string {
  switch (mime) {
    case 'image/jpeg':
    case 'image/jpg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    case 'image/gif':
      return 'gif';
    case 'audio/webm':
      return 'webm';
    case 'audio/mp4':
    case 'audio/x-m4a':
    case 'audio/m4a':
      return 'm4a';
    case 'audio/mpeg':
    case 'audio/mp3':
      return 'mp3';
    case 'audio/wav':
    case 'audio/x-wav':
      return 'wav';
    default:
      return 'bin';
  }
}

function asFile(input: File | Blob, fallbackName: string): File {
  if (input instanceof File) return input;
  return new File([input], fallbackName, { type: input.type || 'application/octet-stream' });
}

export async function uploadMessageMedia(params: {
  conversationId: string;
  file: File | Blob;
  kind: 'image' | 'voice' | 'video';
}): Promise<MessageAttachment> {
  const { conversationId, file, kind } = params;
  if (kind === 'video') return uploadMessageVideo(conversationId, file);

  let blob: Blob = file;
  let mime = file.type || (kind === 'image' ? 'image/jpeg' : 'audio/webm');
  let width: number | null = null;
  let height: number | null = null;

  if (kind === 'image') {
    const asFileInput = asFile(file, `image.${extFromMime(mime)}`);
    try {
      const result = await compressImage(asFileInput);
      blob = result.file;
      mime = result.file.type || mime;
      width = result.width ?? null;
      height = result.height ?? null;
    } catch {
      // Fall back to original file; still measure dimensions.
      try {
        const dims = await getImageDimensions(asFileInput);
        width = dims.width;
        height = dims.height;
      } catch {
        // ignore; leave nulls
      }
    }
  }

  const uuid = makeUuid();
  const ext = extFromMime(mime);
  const path = `${conversationId}/${uuid}.${ext}`;

  const { error } = await supabase.storage
    .from('message-media')
    .upload(path, blob, { contentType: mime, upsert: false });
  if (error) throw error;

  const attachment: MessageAttachment = {
    path,
    kind,
    w: kind === 'image' ? width : null,
    h: kind === 'image' ? height : null,
    size: blob.size,
    uploadStatus: 'uploaded',
  };
  if (kind === 'voice') {
    attachment.duration = null;
  }
  return attachment;
}

/** Brief 241 — a video is uploaded as it is (no compression), with its poster
 * beside it as {conversationId}/{uuid}-poster.jpg. Over 50 MB is not uploaded. */
async function uploadMessageVideo(conversationId: string, file: File | Blob): Promise<MessageAttachment> {
  if (isVideoTooLarge(file.size)) throw new MessageVideoTooLargeError();
  const mime = file.type || 'video/mp4';
  const uuid = makeUuid();
  const path = `${conversationId}/${uuid}.${videoExtFromMime(mime)}`;
  const src = URL.createObjectURL(file);
  try {
    const meta = await readVideoMeta(src);
    const { error } = await supabase.storage
      .from('message-media')
      .upload(path, file, { contentType: mime, upsert: false });
    if (error) throw error;

    // The poster is optional: if it can't be made or stored, the video goes without one.
    let poster: string | null = null;
    try {
      const frame = await makeVideoPoster(uuid, src);
      if (frame) {
        const posterPath = `${conversationId}/${uuid}-poster.jpg`;
        const { error: posterError } = await supabase.storage
          .from('message-media')
          .upload(posterPath, frame, { contentType: 'image/jpeg', upsert: false });
        if (!posterError) poster = posterPath;
      }
    } catch { /* no poster */ }

    return {
      path, kind: 'video', w: meta.width, h: meta.height, duration: meta.duration,
      poster, size: file.size, uploadStatus: 'uploaded',
    };
  } finally {
    try { URL.revokeObjectURL(src); } catch { /* noop */ }
  }
}
