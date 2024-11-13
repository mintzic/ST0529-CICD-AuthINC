const prisma = require('./prisma');


module.exports.getAllTickets = async () => {
    try{
        const data = await prisma.um_chat_ticket.findMany({
            where: {
                
            } 
        })
    }catch(error){
        console.error("Error getAllTask Model ,", error);
    }
}