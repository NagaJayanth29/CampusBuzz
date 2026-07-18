import imageCompression from "browser-image-compression";

export async function compressImage(file: File, maxSizeMB = 1) {
  try {
    return await imageCompression(file, {
      maxSizeMB,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
    });
  } catch {
    return file;
  }
}
