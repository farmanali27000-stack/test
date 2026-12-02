import multer from 'multer';

const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

const fileFilter = (req, file, cb) => {
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const err = new Error('Only JPG, PNG or WEBP images are allowed');
    err.statusCode = 400;
    cb(err);
  }
};

// Keeps the picture in memory, expects one file in a form field called "image"
export const uploadImage = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 }, // 5 MB, one picture
}).single('image');
