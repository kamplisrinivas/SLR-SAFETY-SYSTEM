const prisma = require("../../config/db");

const createLog = async (data) => {
    return await prisma.activityLog.create({
        data
    });
};

const getLogs = async () => {
    return await prisma.activityLog.findMany({
        orderBy: {
            createdAt: "desc"
        }
    });
};

module.exports = {
    createLog,
    getLogs
};