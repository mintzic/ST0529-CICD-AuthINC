const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const crypto = require('crypto');

// Shared config
const uploadConfig = {
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB
    totalSize: 125 * 1024 * 1024, // 125MB
    files: 5,
  },
  allowedTypes: {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'application/pdf': '.pdf',
    'application/msword': '.doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'text/plain': '.txt',
  },
  uploadDir: path.join(process.cwd(), 'uploads', 'tickets'),
};

// Ensure upload directory exists
const ensureUploadDir = async () => {
  try {
    await fs.access(uploadConfig.uploadDir);
  } catch {
    await fs.mkdir(uploadConfig.uploadDir, { recursive: true });
  }
};

// Generate unique filename
const generateFilename = (originalname) => {
  const uniqueId = crypto.randomBytes(8).toString('hex');
  const ext = path.extname(originalname);
  return `${Date.now()}-${uniqueId}${ext}`;
};

// Multer storage config
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    await ensureUploadDir();
    cb(null, uploadConfig.uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, generateFilename(file.originalname));
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  if (!uploadConfig.allowedTypes[file.mimetype]) {
    return cb(new Error('Invalid file type'), false);
  }
  cb(null, true);
};

// REST API upload middleware
const upload = multer({
  storage,
  fileFilter,
  limits: uploadConfig.limits,
}).array('files', uploadConfig.limits.files);

// Socket file upload handler
const handleSocketFileUpload = async (file) => {
  try {
    await ensureUploadDir();

    if (!uploadConfig.allowedTypes[file.type]) {
      throw new Error('Invalid file type');
    }

    if (file.size > uploadConfig.limits.fileSize) {
      throw new Error('File too large');
    }

    const filename = generateFilename(file.name);
    const filepath = path.join(uploadConfig.uploadDir, filename);

    await fs.writeFile(filepath, Buffer.from(file.buffer));

    return {
      filename,
      originalname: file.name,
      mimetype: file.type,
      size: file.size,
      path: filepath,
    };
  } catch (error) {
    throw new Error(`File upload failed: ${error.message}`);
  }
};

// Cleanup on error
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
  uploadConfig,
  upload,
  handleSocketFileUpload,
  cleanupOnError,
};
