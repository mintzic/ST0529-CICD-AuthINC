const prisma = require('../models/prisma');

const getOrCreateStatus = async (status_name) => {
  try {
    const status = await prisma.um_status.findUnique({
      where: { status_name },
    });

    if (status) {
      return status;
    }

    const newStatus = await prisma.um_status.create({
      data: {
        status_name,
      },
    });

    return newStatus;
  } catch (error) {
    console.error('Error fetching status:', error);
    throw error;
  }
};

module.exports = { getOrCreateStatus };
