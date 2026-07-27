import "server-only";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export function isCloudinaryConfigured(): boolean {
  return !!(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
}

export interface UploadResult {
  publicId: string;
  url: string;
  width: number;
  height: number;
}

/** Upload d'un buffer image vers Cloudinary (dossier "elizoziles"). */
export function uploadImage(
  buffer: Buffer,
  opts: { folder?: string; publicId?: string } = {}
): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: opts.folder || "elizoziles",
        public_id: opts.publicId,
        overwrite: true,
        resource_type: "image",
        // Sécurité : on n'accepte que des images.
        allowed_formats: ["jpg", "jpeg", "png", "webp", "avif"],
      },
      (err, res) => {
        if (err || !res) return reject(err || new Error("Échec de l'upload Cloudinary"));
        resolve({
          publicId: res.public_id,
          url: res.secure_url,
          width: res.width,
          height: res.height,
        });
      }
    );
    stream.end(buffer);
  });
}

export async function deleteImage(publicId: string): Promise<void> {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch {
    /* on ignore : la suppression du fichier distant n'est pas critique */
  }
}

export { cloudinary };
