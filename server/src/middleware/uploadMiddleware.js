const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const crypto = require('crypto');

// Ensure upload directory exists
const createUploadDir = async () => {
  const uploadDir = path.join(process.cwd(), 'uploads', 'tickets');
  try {
    await fs.access(uploadDir);
  } catch {
    await fs.mkdir(uploadDir, { recursive: true });
  }
  return uploadDir;
};

// Configure multer storage
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = await createUploadDir();
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename
    const uniqueId = crypto.randomBytes(8).toString('hex');
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${uniqueId}${ext}`);
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/pdf',
    'text/plain',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${file.mimetype} not allowed`), false);
  }
};

// Export configured multer middleware
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 5,
  },
});

// Clean up files on error
const cleanupOnError = async (files) => {
  if (!files) return;

  const filesToDelete = Array.isArray(files) ? files : [files];

  for (const file of filesToDelete) {
    try {
      await fs.unlink(file.path);
    } catch (error) {
      console.error(`Failed to delete file ${file.path}:`, error);
    }
  }
};

module.exports = {
  uploadTicketFiles: upload.array('files', 5),
  cleanupOnError,

  handleUpload: async (req, res, next) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: 'No files uploaded' });
      }

      const fileUrls = req.files.map((file) => ({
        url: `/uploads/tickets/${file.filename}`,
        originalName: file.originalname,
        filename: file.filename,
        mimetype: file.mimetype,
        size: file.size,
        path: file.path,
      }));

      res.json(fileUrls);
    } catch (error) {
      await cleanupOnError(req.files);
      next(error);
    }
  },
};
