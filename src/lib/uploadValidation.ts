export const MAX_UPLOAD_SIZE_BYTES = 35 * 1024 * 1024; // 35 MB
export const MAX_UPLOAD_SIZE_LABEL = '35MB';

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/pjpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

const ALLOWED_IMAGE_EXTENSIONS = new Set([
  'jpg',
  'jpeg',
  'jpe',
  'pjpeg',
  'png',
  'webp',
  'heic',
  'heif',
]);

export const IMAGE_ACCEPT_ATTR =
  '.jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif';

export const RECEIPT_ACCEPT_ATTR =
  '.jpg,.jpeg,.png,.webp,.heic,.heif,.pdf,image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf';

/**
 * Validates file type and max 5MB size for frontend uploads.
 * Returns an error message string if invalid, or null if valid.
 */
export function validateUploadFile(
  file: File,
  options: { allowPdf?: boolean } = {}
): string | null {
  const { allowPdf = false } = options;
  const mime = (file.type || '').split(';')[0].trim().toLowerCase();
  const extMatch = /\.([a-zA-Z0-9]+)$/.exec(file.name || '');
  const ext = extMatch ? extMatch[1].toLowerCase() : '';

  const isAllowedImage =
    ALLOWED_IMAGE_MIME_TYPES.has(mime) ||
    ((!mime || mime === 'application/octet-stream') && ALLOWED_IMAGE_EXTENSIONS.has(ext));

  const isAllowedPdf =
    allowPdf &&
    (mime === 'application/pdf' || ((!mime || mime === 'application/octet-stream') && ext === 'pdf'));

  if (!isAllowedImage && !isAllowedPdf) {
    return allowPdf
      ? 'Invalid file type. Allowed formats: JPG, PNG, WEBP, HEIC, or PDF.'
      : 'Invalid file type. Allowed formats: JPG, PNG, WEBP, or HEIC.';
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(2);
    return `File size must be ${MAX_UPLOAD_SIZE_LABEL} or less (selected file is ${mb} MB).`;
  }

  return null;
}
