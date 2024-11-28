const express = require('express');
const multer = require('multer');
const router = express.Router();
const controller = require('../controllers/ticketController');

const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/jpg'];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG and PNG files are allowed.'));
    }
  },
});

router.post('/upload', upload.single('file'), controller.createAsset);

router.get('/', controller.getAllTickets);

router.get('/:id', controller.getTicketById);

router.put('/:id', controller.updateTicket);

router.delete('/:id', controller.deleteTicket);

module.exports = router;
