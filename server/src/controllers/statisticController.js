const model = require('../models/');
const prisma = require('../models/prisma');

module.exports.getAllTickets = async(req,res)=>{
try{
    let count;
     count = await model.getAllTickets();


}catch(error){
    console.error("Error  getAlltickets", error);
}
}