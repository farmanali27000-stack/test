import cloudinary from '../config/cloudinary.js';

// Sends an image (held in memory) to Cloudinary and returns its details
export const uploadToCloudinary = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'naqshhub/designs', resource_type: 'image' },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    stream.end(buffer);
  });

// Removes an image from Cloudinary using its public id
export const deleteFromCloudinary = (publicId) => cloudinary.uploader.destroy(publicId);
