const model = require('../models/statisticsModel');


module.exports.getAllUserActivityByDate = async (req , res )=>{
    const user_id = res.locals.userId || 1;
    const site_id = res.locals.site_id || 1;
    const date = res.body.date ;
   try{
        let result;
        if(user_id && site_id && date){
            result = await model.getAllUserActivityByDate(user_id,site_id,date);
        }
   }catch(error){
    return res.status(500).json({ error: error.message });
   }

}
module.exports.getAlluserActivityByDateRange = async (req,res)=>{
    const user_id = res.locals.userId ||1;
    const site_id = res.locals.siteId ||1;

}