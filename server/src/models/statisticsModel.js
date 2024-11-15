const { PrismaClient, Prisma } = require('@prisma/client');
const prisma = new PrismaClient();

module.exports.getAllUserActivityByDate = async (user_id, site_id, date) => {
    try {
        console.log('Getting activity for:', { user_id, site_id, date });

        // Create start and end date in UTC
        const startDate = new Date(date);
        startDate.setUTCHours(0, 0, 0, 0);
        
        const endDate = new Date(date);
        endDate.setUTCHours(23, 59, 59, 999);

        console.log('Query date range:', {
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString()
        });

        // Get all user chats
        const userChats = await prisma.um_chat.findMany({
            where: {
                user_id: parseInt(user_id),
                site_id: parseInt(site_id)
            },
            select: {   
                chat_id: true
            },
            orderBy: {
                created_at: 'desc'
            }
        });

        console.log('Found user chats:', userChats);

        if (!userChats.length) {
            return Array.from({ length: 24 }, (_, hour) => ({
                date: date,
                hour: `${String(hour).padStart(2, '0')}:00`,
                messages: 0
            }));
        }

        // Extract all chat IDs
        const chatIds = userChats.map(chat => chat.chat_id);

        // Query with raw SQL to handle timezone properly
        const allMessages = await prisma.$queryRaw`
            SELECT *
            FROM um_chat_message
            WHERE chat_id IN (${Prisma.join(chatIds)})
            AND created_at >= ${startDate}
            AND created_at <= ${endDate}
            ORDER BY created_at ASC
        `;

        console.log(`Found ${allMessages.length} total messages with timestamps:`, 
            allMessages.map(msg => msg.created_at));

        // Create hourly map based on UTC hours
        const hourlyMap = new Map();
        allMessages.forEach(message => {
            const messageDate = new Date(message.created_at);
            const hour = messageDate.getUTCHours();
            hourlyMap.set(hour, (hourlyMap.get(hour) || 0) + 1);
        });

        // Create final formatted data with all hours
        const hourlyData = Array.from({ length: 24 }, (_, hour) => ({
            date: date,
            hour: `${String(hour).padStart(2, '0')}:00`,
            messages: hourlyMap.get(hour) || 0
        }));

        console.log('Final formatted hourly data:', hourlyData);
        return hourlyData;

    } catch (error) {
        console.error('Error in getAllUserActivityByDate:', error);
        throw new Error(`Failed to fetch user activity data: ${error.message}`);
    }
};


module.exports.getUserActivityByDateRange = async (user_id, site_id, startDate, endDate) => {
    try {
        console.log('Getting activity range for:', { user_id, site_id, startDate, endDate });

        const start = new Date(startDate);
        start.setUTCHours(0, 0, 0, 0);
        
        const end = new Date(endDate);
        end.setUTCHours(23, 59, 59, 999);

        console.log('Query date range:', {
            start: start.toISOString(),
            end: end.toISOString()
        });

        // Get all user chats
        const userChats = await prisma.um_chat.findMany({
            where: {
                user_id: parseInt(user_id),
                site_id: parseInt(site_id)
            },
            select: {
                chat_id: true
            }
        });

        console.log('Found user chats:', userChats);

        if (!userChats.length) {
            console.log('No chats found for user');
            return [];
        }

        const chatIds = userChats.map(chat => chat.chat_id);

        // Query messages across all chats
        const allMessages = await prisma.$queryRaw`
        SELECT *
        FROM um_chat_message
        WHERE chat_id IN (${Prisma.join(chatIds)})
        AND created_at >= ${start}
        AND created_at <= ${end}
        ORDER BY created_at ASC
    `;

        console.log(`Found ${allMessages.length} total messages across ${chatIds.length} chats`);

        const dates = [];
        const currentDate = new Date(start);
        while (currentDate <= end) {
            dates.push(new Date(currentDate));
            currentDate.setDate(currentDate.getDate() + 1);
        }

        const dailyMap = new Map();
        allMessages.forEach(message => {
            const dateStr = message.created_at.toISOString().split('T')[0];
            dailyMap.set(dateStr, (dailyMap.get(dateStr) || 0) + 1);
        });

        const formattedData = dates.map(date => ({
            date: date.toISOString().split('T')[0],
            messages: dailyMap.get(date.toISOString().split('T')[0]) || 0,
            displayDate: date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                timeZone: 'UTC'
            })
        }));

        console.log('Final formatted daily data:', formattedData);
        return formattedData;

    } catch (error) {
        console.error('Error in getUserActivityByDateRange:', error);
        throw new Error(`Failed to fetch date range activity data: ${error.message}`);
    }
};




module.exports.getAllTickets = async (user_id, site_id) => {
    console.log('Model: Starting getAllTickets query with user_id:', user_id, 'site_id:', site_id);
    
    try {
        const userChat = await prisma.um_chat.findMany({
            where: {
                user_id: parseInt(user_id),
                site_id: parseInt(site_id),
            },
            select: {
                chat_id: true,
            },
            orderBy: {
                created_at: 'desc',
            },
        });
        
        console.log('Model: Found user chats:', userChat);
        
        const chatIds = userChat.map((chat) => chat.chat_id);
        console.log('Model: Extracted chat IDs:', chatIds);
        
        const count = await prisma.um_chat_ticket.count({
            where: {
                chat_id: { in: chatIds },
            },
        });
        
        console.log('Model: Total tickets count:', count);
        return count;
        
    } catch (error) {
        console.error('Model Error in getAllTickets:', error);
        throw new Error(`Failed to Fetch tickets: ${error.message}`);
    }
};
  

module.exports.getAllTasksQueue = async (startDate, endDate) => {
    try {
        const result = await prisma.um_status.findMany({
            where: {
                status_name: {
                    in: ['Processing', 'Completed', 'Failed']
                },
                um_task_queue: {
                    some: {
                        updated_at: {
                            gte: new Date(startDate),
                            lte: new Date(endDate)
                        }
                    }
                }
            },
            select: {
                status_name: true,
                um_task_queue: {
                    where: {
                        updated_at: {
                            gte: new Date(startDate),
                            lte: new Date(endDate)
                        }
                    },
                    select: {
                        updated_at: true
                    }
                }
            }
        });

        // Group by date
        const dateMap = new Map();
        result.forEach(status => {
            status.um_task_queue.forEach(task => {
                const date = task.updated_at.toISOString().split('T')[0];
                if (!dateMap.has(date)) {
                    dateMap.set(date, {
                        date,
                        Processing: 0,
                        Completed: 0,
                        Failed: 0
                    });
                }
                dateMap.get(date)[status.status_name]++;
            });
        });

        // Convert to array and sort by date
        const sortedData = Array.from(dateMap.values())
            .sort((a, b) => a.date.localeCompare(b.date));

        // If there's no data for certain dates, fill with zeros
        const allDates = getDatesInRange(new Date(startDate), new Date(endDate));
        return allDates.map(date => {
            return dateMap.get(date) || {
                date,
                Processing: 0,
                Completed: 0,
                Failed: 0
            };
        });
    } catch (error) {
        console.error(error);
        throw error;
    }
};

// Helper function to get all dates in a range
function getDatesInRange(startDate, endDate) {
    const dates = [];
    let currentDate = new Date(startDate);
    
    while (currentDate <= endDate) {
        dates.push(currentDate.toISOString().split('T')[0]);
        currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return dates;
}