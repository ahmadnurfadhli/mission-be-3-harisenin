const path = require('path');

/**
 * POST /upload
 * Accepts a single file payload (field name: 'file') and returns the saved file path
 */
const uploadFile = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: "No file uploaded. Please provide a file with field name 'file'.",
        data: null
      });
    }

    const relativePath = `/uploads/${req.file.filename}`;

    return res.status(201).json({
      status: 'success',
      message: 'File uploaded successfully',
      data: {
        filename: req.file.filename,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        path: relativePath,
        filePath: relativePath
      }
    });
  } catch (error) {
    console.error('File Upload Controller Error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to upload file',
      error: error.message
    });
  }
};

module.exports = {
  uploadFile
};
