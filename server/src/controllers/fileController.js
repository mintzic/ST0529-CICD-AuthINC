const multer = require('multer');
const path = require('path');
const fs = require('fs');
// const prisma = require('../models/prisma');
const { generateUUID } = require('../lib/uuidGen');

// Upload configuration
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
  uploadDir: path.join(__dirname, '../../uploads'),
  errors: {
    SIZE_LIMIT: `File size exceeds the limit of ${FILE_LIMITS.MAX_FILE_SIZE / (1024 * 1024)}MB`,
    TOTAL_LIMIT: `Total upload size exceeds the limit of ${FILE_LIMITS.MAX_TOTAL_SIZE / (1024 * 1024)}MB`,
    TYPE: 'Invalid file type. Allowed types: JPG, PNG, PDF, DOC, DOCX, TXT',
    COUNT: `Maximum 5 files can be uploaded at once`,
  },
};

// Ensure upload directory exists
if (!fs.existsSync(uploadConfig.uploadDir)) {
  fs.mkdirSync(uploadConfig.uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadConfig.uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = uploadConfig.allowedTypes[file.mimetype];
    const uniqueName = `${generateUUID()}${ext}`;
    cb(null, uniqueName);
  },
});

// Generate metadata for files
const generateMetadata = (file, req) => {
  const metadata = {
    storage: {
      path: file.path,
      originalName: file.originalname,
      encoding: file.encoding,
    },
    upload: {
      timestamp: new Date().toISOString(),
      ip: req.ip,
      user_id: req.user?.id,
    },
  };

  if (file.mimetype.startsWith('image/')) {
    metadata.image = {
      type: 'image',
      format: file.mimetype.split('/')[1],
    };
  } else if (file.mimetype === 'application/pdf') {
    metadata.document = {
      type: 'document',
      format: 'pdf',
    };
  }

  return metadata;
};

// File filter function
let totalSize = 0;
const fileFilter = (req, file, cb) => {
  try {
    if (!uploadConfig.allowedTypes[file.mimetype]) {
      return cb(new Error(uploadConfig.errors.TYPE), false);
    }

    totalSize += file.size;
    if (totalSize > uploadConfig.limits.totalSize) {
      return cb(new Error(uploadConfig.errors.TOTAL_LIMIT), false);
    }

    cb(null, true);
  } catch (error) {
    cb(error, false);
  }
};

// Create multer upload instance
const upload = multer({
  storage,
  fileFilter,
  limits: uploadConfig.limits,
}).array('files', uploadConfig.limits.files);

// Upload files handler
module.exports.uploadFiles = async (req, res) => {
  try {
    totalSize = 0; // Reset total size for new upload

    upload(req, res, async (err) => {
      if (err instanceof multer.MulterError) {
        switch (err.code) {
          case 'LIMIT_FILE_SIZE':
            return res.status(400).json({
              success: false,
              error: uploadConfig.errors.SIZE_LIMIT,
            });
          case 'LIMIT_FILE_COUNT':
            return res.status(400).json({
              success: false,
              error: uploadConfig.errors.COUNT,
            });
          default:
            return res.status(400).json({
              success: false,
              error: err.message,
            });
        }
      } else if (err) {
        return res.status(400).json({
          success: false,
          error: err.message,
        });
      }

      try {
        const messageId = parseInt(req.body.message_id);
        const uploadedFiles = await Promise.all(
          req.files.map(async (file) => {
            const asset = await prisma.um_ticket_asset.create({
              data: {
                message_id: messageId,
                file_name: file.filename,
                file_type: file.mimetype,
                file_size: file.size,
                metadata: generateMetadata(file, req),
              },
            });

            return asset;
          })
        );

        res.json({
          success: true,
          message: 'Files uploaded successfully',
          files: uploadedFiles,
        });
      } catch (dbError) {
        // Clean up uploaded files if database operation fails
        req.files.forEach((file) => {
          fs.unlinkSync(file.path);
        });

        res.status(500).json({
          success: false,
          error: 'Failed to save file information',
          details: dbError.message,
        });
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message,
    });
  }
};

// Delete file handler
module.exports.deleteFile = async (req, res) => {
  try {
    const { asset_id } = req.params;

    const asset = await prisma.um_ticket_asset.findFirst({
      where: { asset_id: parseInt(asset_id) },
    });

    if (!asset) {
      return res.status(404).json({
        success: false,
        error: 'File not found',
      });
    }

    const filePath = path.join(uploadConfig.uploadDir, asset.file_name);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await prisma.um_ticket_asset.delete({
      where: { asset_id: parseInt(asset_id) },
    });

    res.json({
      success: true,
      message: 'File deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to delete file',
      details: error.message,
    });
  }
};

// Get file handler
module.exports.getFile = async (req, res) => {
  try {
    const { asset_id } = req.params;

    const asset = await prisma.um_ticket_asset.findUnique({
      where: { asset_id: parseInt(asset_id) },
    });

    if (!asset) {
      return res.status(404).json({
        success: false,
        error: 'File not found',
      });
    }

    const filePath = path.join(uploadConfig.uploadDir, asset.file_name);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        error: 'File not found on server',
      });
    }

    res.sendFile(filePath);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve file',
      details: error.message,
    });
  }
};
