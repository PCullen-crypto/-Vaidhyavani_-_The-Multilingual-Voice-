function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Could not read audio file.'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read audio file.'));
      reader.onabort = () => reject(new Error('Audio file read was cancelled.'));
      reader.readAsDataURL(file);
    } catch (err) {
      reject(err instanceof Error ? err : new Error('Unable to read audio file.'));
    }
  });
}

export async function readAudioFileAsDataUrl(
  file: Blob
): Promise<{ dataUrl: string; mimeType: string }> {
  const dataUrl = await readFileAsDataUrl(file);
  return {
    dataUrl,
    mimeType: file.type || 'audio/webm',
  };
}
