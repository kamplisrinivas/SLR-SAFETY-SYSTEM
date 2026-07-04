const activityLogService = require("./activity-log.service");

const getAllLogs = async (req, res) => {
    try {
        const logs = await activityLogService.getLogs();

        res.status(200).json({
            success: true,
            data: logs
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

module.exports = {
    getAllLogs
};