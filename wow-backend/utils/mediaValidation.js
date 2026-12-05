export const ALLOWED_IMAGE_DATA_URL =
  /^data:image\/(png|jpe?g|webp|gif|avif);base64,[A-Za-z0-9+/=\s]+$/i;

export const ALLOWED_VIDEO_DATA_URL =
  /^data:video\/(mp4|webm|quicktime|x-m4v|ogg);base64,[A-Za-z0-9+/=\s]+$/i;

export const MAX_IMAGE_STR_LENGTH = 10 * 1024 * 1024; // ~7.5MB binary
export const MAX_VIDEO_STR_LENGTH = 15 * 1024 * 1024; // ~11MB binary

export function isValidBase64Image(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_IMAGE_STR_LENGTH) return false;
  return ALLOWED_IMAGE_DATA_URL.test(trimmed);
}

export function isValidBase64Video(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_VIDEO_STR_LENGTH) return false;
  return ALLOWED_VIDEO_DATA_URL.test(trimmed);
}

export function normalizeBase64(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function getMediaVersion(doc) {
  if (!doc) return '1';
  if (doc.updatedAt) {
    const ms = new Date(doc.updatedAt).getTime();
    if (Number.isFinite(ms) && ms > 0) return String(ms);
  }
  return String(doc.order ?? 1);
}

export function stripImageAndAttachUrl(doc, imageRoutePrefix) {
  if (!doc) return doc;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  delete obj.image;
  const id = obj._id || obj.id;
  if (id && imageRoutePrefix) {
    obj.imageUrl = `${imageRoutePrefix}/${id}?v=${encodeURIComponent(getMediaVersion(obj))}`;
  }
  return obj;
}
