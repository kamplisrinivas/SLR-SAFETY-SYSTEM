const service = require('./auditFinding.service');

const createFinding = async (req, res) => {

    try {

        const finding = await service.createFinding(req.body);

        return res.status(201).json({
            success: true,
            message: "Audit finding created successfully",
            data: finding
        });

    } catch (err) {

        return res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

module.exports = { createFinding };