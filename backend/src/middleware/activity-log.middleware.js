const activityLogService = require("../modules/activity-log/activity-log.service");

const activityLogger = (action, module) => {
    return (req, res, next) => {

        const originalJson = res.json;

        res.json = async function (body) {

            try {

                const user = req.user || {};

                await activityLogService.createLog({
                    userId: user.id || null,
                    employeeId: user.employeeId || null,
                    action,
                    module,
                    description: body?.message || action,
                    method: req.method,
                    endpoint: req.originalUrl,
                    ipAddress: req.ip,
                    userAgent: req.headers["user-agent"],
                    status: res.statusCode < 400 ? "SUCCESS" : "FAILED"
                });

            } catch (err) {
                console.error("Activity log error:", err);
            }

            return originalJson.call(this, body);
        };

        next();
    };
};

module.exports = activityLogger;