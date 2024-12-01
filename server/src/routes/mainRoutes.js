const express = require('express');
const router = express.Router();

const notificationRoutes = require('./notificationRoutes');
const mailRoutes = require('./mailRoutes');
const taskRoutes = require('./taskRoutes');
const debugRoutes = require('./debugRoutes');
const statisticsRoute = require('./statisticsRoute');
const userSessionRoutes = require('./userSessionRoutes');
// // const fileRoutes = require('./fileRoutes');
// const ticketRoutes = require('./ticketRoutes');

router.use('/s', statisticsRoute);
router.use('/d', debugRoutes);
router.use('/n', notificationRoutes);
router.use('/m', mailRoutes);
router.use('/t', taskRoutes);
router.use('us', userSessionRoutes);
// router.use('/tk', ticketRoutes);

module.exports = router;
