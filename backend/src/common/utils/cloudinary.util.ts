import * as crypto from 'crypto';
import * as fs from 'fs';

/**
 * Uploads an image file to Cloudinary when CLOUDINARY_CLOUD_NAME,
 * CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET are configured, and removes
 * the local temp file so zero image bytes remain on the VPS disk.
 * Falls back to the local PUBLIC_API_ORIGIN/uploads/<filename> URL otherwise.
 */
export async function resolveUploadedImageUrl(
  file: Express.Multer.File,
  folder = 'hotel-travel-mitra',
): Promise<string> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (cloudName && apiKey && apiSecret && file.path && fs.existsSync(file.path)) {
    try {
      const timestamp = Math.floor(Date.now() / 1000);
      const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
      const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

      const buffer = fs.readFileSync(file.path);
      const form = new FormData();
      form.append('file', new Blob([buffer], { type: file.mimetype || 'image/webp' }), file.filename);
      form.append('api_key', apiKey);
      form.append('timestamp', String(timestamp));
      form.append('folder', folder);
      form.append('signature', signature);

      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: form,
      });

      if (res.ok) {
        const json = (await res.json()) as { secure_url?: string };
        if (json?.secure_url) {
          fs.unlink(file.path, () => undefined);
          return json.secure_url;
        }
      }
    } catch {
      // Fall back to local disk URL if external upload fails
    }
  }

  const port = process.env.PORT || 4000;
  const baseUrl = process.env.PUBLIC_API_ORIGIN || `http://localhost:${port}`;
  return `${baseUrl}/uploads/${file.filename}`;
}
