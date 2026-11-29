/**
 * One share-or-download path for exported card images (Top 10 sheet, Courses
 * legacy card). Shares the file when the platform accepts files; a cancelled
 * share (AbortError) does nothing; otherwise the image downloads. Capture
 * failures are the caller's to toast.
 */
export function downloadImageFile(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function shareImageFile(blob: Blob, filename: string, title: string): Promise<void> {
  const file = new File([blob], filename, { type: 'image/png' });
  if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return;
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
    }
  }
  downloadImageFile(blob, filename);
}
