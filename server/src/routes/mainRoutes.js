const express = require('express');
const router = express.Router();

const notificationRoutes = require('./notificationRoutes');
const mailRoutes = require('./mailRoutes');
const taskRoutes = require('./taskRoutes');
const debugRoutes = require('./debugRoutes');
const ticketRoutes = require('./ticketRoutes');
// const chatRoutes = require('./chatRoutes');

router.use('/d', debugRoutes);
router.use('/n', notificationRoutes);
router.use('/m', mailRoutes);
router.use('/t', taskRoutes);
router.use('/tk', ticketRoutes);
// router.use('/c', chatRoutes);

module.exports = router;
