const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure root /uploads directory exists
const uploadDirectory = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

// Multer disk storage configuration pointing to /uploads in root directory
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const extension = path.extname(file.originalname).toLowerCase();
    const basename = path.basename(file.originalname, extension).replace(/[^a-zA-Z0-9]/g, '_');
    cb(null, `${basename}-${uniqueSuffix}${extension}`);
  }
});

// File filter (validates case-insensitive image file extensions and image/* mimetypes)
const fileFilter = (req, file, cb) => {
  const allowedExtensions = /\.(jpg|jpeg|png|gif|webp|svg)$/i;
  const isExtensionValid = allowedExtensions.test(file.originalname);
  const isMimeTypeValid = file.mimetype && file.mimetype.startsWith('image/');

  if (isExtensionValid || isMimeTypeValid) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (JPEG, JPG, PNG, WEBP, GIF, SVG) are allowed!'), false);
  }
};

// Multer upload instance
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB maximum file size limit
  },
  fileFilter
});

module.exports = upload;
