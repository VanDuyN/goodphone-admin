const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

export const IMAGE_ACCEPT = TYPES.join(',');

/** The key of what is wrong with a chosen picture, before it is sent; the server checks again. */
export function imageProblem(file: File) {
  if (!TYPES.includes(file.type)) return 'errors.code.INVALID_UPLOAD' as const;
  if (file.size > MAX_BYTES) return 'errors.code.FILE_TOO_LARGE' as const;
  return null;
}
