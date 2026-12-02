// Checks the settings in .env when the server starts, so a missing value fails loudly
// at startup instead of causing a confusing error on the first request.

const REQUIRED = ['MONGO_URI', 'JWT_SECRET'];
const CLOUDINARY = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'];

export const checkEnv = () => {
  const missing = REQUIRED.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    console.error(`Missing required settings in server/.env: ${missing.join(', ')}`);
    console.error('Copy server/.env.example to server/.env and fill them in.');
    process.exit(1);
  }

  if (process.env.NODE_ENV === 'production' && process.env.JWT_SECRET.length < 32) {
    console.error('JWT_SECRET must be at least 32 characters in production.');
    process.exit(1);
  }

  // Not fatal: the site works, only uploading design pictures does not
  const missingCloudinary = CLOUDINARY.filter((name) => !process.env[name]);
  if (missingCloudinary.length > 0) {
    console.warn(
      `Cloudinary is not configured (${missingCloudinary.join(', ')}): design uploads will fail.`
    );
  }
};
