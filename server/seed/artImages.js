import cloudinary from '../config/cloudinary.js';
import { hennaSvg } from './hennaArt.js';

const hasCloudinary = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

// Turns a design title into a picture address.
// With Cloudinary: uploads the line art (converted to PNG) and returns its URL and public id.
// Without Cloudinary: returns the SVG as a data: address, which works in the browser too.
export async function artImage(title) {
  const svg = hennaSvg(title);

  if (!hasCloudinary()) {
    return { imageUrl: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}` };
  }

  const uploaded = await cloudinary.uploader.upload(
    `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`,
    { folder: 'naqshhub/designs', resource_type: 'image', format: 'png' }
  );
  return { imageUrl: uploaded.secure_url, imagePublicId: uploaded.public_id };
}
