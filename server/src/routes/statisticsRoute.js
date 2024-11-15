const express = require('express');
const router = express.Router();
const jwtMiddleware = require('../middleware/jwtMiddleware');
const siteMiddleware = require('../middleware/siteMiddleware');
const logRequestMiddleware = require('../middleware/logRequestMiddleware');

const statisticsController = require('../controllers/statisticsController');

router.get(
    '/s',
    //jwtMiddleware.verifyToken,
    //siteMiddleware.getSiteIdBySiteApiKey,
    statisticsController.getAllUserActivityByDate
)
router.get(
    '/r',
    //jwtMiddleware.verifyToken,
    //siteMiddleware.getSiteIdBySiteApiKey,
    statisticsController.getUserActivityByDateRange
);

router.get(
    '/t',
    //jwtMiddleware.verifyToken,
    //siteMiddleware.getSiteIdBySiteApiKey,
    statisticsController.getAllTickets
);
router.get(
    '/q',
        //jwtMiddleware.verifyToken,
    //siteMiddleware.getSiteIdBySiteApiKey,
    statisticsController.getAllTaskQueue
)




module.exports = router;
