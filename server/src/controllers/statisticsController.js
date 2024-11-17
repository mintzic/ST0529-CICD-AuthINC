const { stat } = require('fs');
const statisticsModel  = require('../models/statisticsModel');
const decryptData = require('../lib/decryptData');
const e = require('express');
require('dotenv').config();


module.exports.getAllUserActivityByDate = async (req, res) => {
    const user_id = 3;
    const site_id =  1;
    const { date } = req.query;
    
    try {
        const result = await statisticsModel.getAllUserActivityByDate(user_id, site_id, date);
        return res.json(result);
    } catch (error) {
        console.error('Error fetching user activity:', error);
        return res.status(500).json({ error: error.message });
    }
};

module.exports.getUserActivityByDateRange = async (req, res) => {
    const user_id = 3;
    const site_id = 1;
    const { startDate, endDate } = req.query;
    
    try {
        if (!startDate || !endDate) {
            return res.status(400).json({ error: 'Start date and end date are required' });
        }

        // Validate date format
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            return res.status(400).json({ error: 'Invalid date format' });
        }

        // Validate date range
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays > 30) {
            return res.status(400).json({ error: 'Date range cannot exceed 30 days' });
        }

        const result = await statisticsModel.getUserActivityByDateRange(
            user_id,
            site_id,
            startDate,
            endDate
        );
        return res.json(result);
    } catch (error) {
        console.error('Error fetching user activity range:', error);
        return res.status(500).json({ error: error.message });
    }
};

module.exports.getAllTickets = async (req, res) => {
    const user_id = 3;
    const site_id = 1;
    
    console.log('Controller: Getting tickets for user_id:', user_id, 'site_id:', site_id);
    
    try {
        const result = await statisticsModel.getAllTickets(user_id, site_id);
        console.log('Controller: Successfully retrieved ticket count:', result);
        return res.json({ count: result });
    } catch(error) {
        console.error('Controller Error getting All Tickets:', error);
        return res.status(500).json({ error: error.message });
    }
};



module.exports.getAllStatTask = async (req,res)=>{
    try{
        const result = await statisticsModel.getAllStatTask();
        return res.json({ count: result });
    }catch(error){
        console.error('Controller Error getting AllEmailTask ', error);
        return res.status(500).json({ error: error.message });
    }
}


module.exports.getAllTaskQueue = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        if (!startDate || !endDate) {
            return res.status(400).json({ error: 'Start date and end date are required' });
        }

        const result = await statisticsModel.getAllTasksQueue(startDate, endDate);
        return res.json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports.getSingleDayTasks = async (req, res) => {
    try {
        const { date } = req.query; 
        if (!date) {
            return res.status(400).json({ error: 'Date is required' });
        }
        const result = await statisticsModel.getDailyTask(date);
        return res.json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};