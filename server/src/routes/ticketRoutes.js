
// const express = require('express');
// const router = express.Router();

// const ticketController = require('../controllers/ticketController');
// const roleController = require('../controllers/roleController');
// const jwtMiddleware = require('../middleware/jwtMiddleware');

// router.get('/', ticketController.getAllTickets);
// router.get('/:ticket_id', ticketController.getUniqueTicket);

// // router.post('/up', ticketController.handleUpload);
// // router.post('/', jwtMiddleware.verifyToken, roleController.checkAdmin, ticketController.createTicket);

// // router.put('/:ticket_id', jwtMiddleware.verifyToken, roleController.checkAdmin, ticketController.updateTicket);

// // router.delete('/:ticket_id', jwtMiddleware.verifyToken, roleController.checkAdmin, ticketController.deleteTicket);

// router.post('/', ticketController.createTicket);

// router.put('/:ticket_id', ticketController.updateTicket);

// router.delete('/:ticket_id', ticketController.deleteTicket);

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { generateUUID } = require('../lib/uuidGen');
const controller = require('../controllers/ticketController');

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
    SIZE_LIMIT: (size) => `File size exceeds the limit of ${size / (1024 * 1024)}MB`,
    TOTAL_LIMIT: (size) => `Total upload size exceeds the limit of ${size / (1024 * 1024)}MB`,
    TYPE: 'Invalid file type. Allowed types: JPG, PNG, PDF, DOC, DOCX, TXT',
    COUNT: 'Maximum 5 files can be uploaded at once',
  },
};

// Create uploads directory if it doesn't exist
if (!fs.existsSync(uploadConfig.uploadDir)) {
  fs.mkdirSync(uploadConfig.uploadDir, { recursive: true });
}

// Configure multer storage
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

// Track total upload size
let totalSize = 0;

// File filter for validation
const fileFilter = (req, file, cb) => {
  try {
    // Check file type
    if (!uploadConfig.allowedTypes[file.mimetype]) {
      return cb(new Error(uploadConfig.errors.TYPE), false);
    }

    // Check individual file size
    if (file.size > uploadConfig.limits.fileSize) {
      return cb(new Error(uploadConfig.errors.SIZE_LIMIT(uploadConfig.limits.fileSize)), false);
    }

    // Check total upload size
    totalSize += file.size;
    if (totalSize > uploadConfig.limits.totalSize) {
      return cb(new Error(uploadConfig.errors.TOTAL_LIMIT(uploadConfig.limits.totalSize)), false);
    }

    cb(null, true);
  } catch (error) {
    cb(error, false);
  }
};

// Reset total size after each request
router.use((req, res, next) => {
  res.on('finish', () => {
    totalSize = 0;
  });
  next();
});

// Create multer upload instance
const upload = multer({
  storage,
  fileFilter,
  limits: uploadConfig.limits,
}).array('files', uploadConfig.limits.files);

// Metadata generator for files
const generateMetadata = (file, req) => ({
  storage: {
    path: file.path,
    originalName: file.originalname,
    encoding: file.encoding,
    size: file.size,
    mimetype: file.mimetype,
  },
  upload: {
    timestamp: new Date().toISOString(),
    ip: req.ip,
    user_id: req.user?.id,
  },
  type: file.mimetype.startsWith('image/')
    ? {
        category: 'image',
        format: file.mimetype.split('/')[1],
      }
    : {
        category: 'document',
        format: file.mimetype.split('/')[1] || 'unknown',
      },
});

const attachMetadata = (req, res, next) => {
  if (!req.files && !req.file) {
    return next();
  }

  if (req.file) {
    // Single file upload
    req.fileMetadata = generateMetadata(req.file, req);
  } else {
    // Multiple files upload
    req.filesMetadata = req.files.map((file) => generateMetadata(file, req));
  }

  next();
};

// Error handling middleware
const handleUpload = (req, res, next) => {
  upload(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: uploadConfig.errors.SIZE_LIMIT(uploadConfig.limits.fileSize) });
      }
      if (err.code === 'LIMIT_FILE_COUNT') {
        return res.status(400).json({ error: uploadConfig.errors.COUNT });
      }
      return res.status(400).json({ error: err.message });
    } else if (err) {
      return res.status(400).json({ error: err.message });
    }
    next();
  });
};

router.use((req, res, next) => {
  res.on('finish', () => {
    totalSize = 0;
  });
  next();
});

router.post('/single', handleUpload, attachMetadata, controller.createAsset);
router.post('/multiple', handleUpload, attachMetadata, controller.createMultipleAssets);
router.post('/socket', handleUpload, attachMetadata, controller.createAssetSocket);
router.get('/:id', controller.getAssetById);
router.get('s/:id', controller.serveFile);
router.delete('/:id', controller.deleteAsset);


// module.exports = router;
