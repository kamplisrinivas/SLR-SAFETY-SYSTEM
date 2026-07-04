const findingService = require('./finding.service');

const {
    createFindingSchema
} = require('./finding.validation');

const createFinding = async (req, res) => {

    try {

        const { error } = createFindingSchema.validate(req.body);

        if (error) {

            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        const finding = await findingService.createFinding(req.body);

        res.status(201).json({
            success: true,
            message: 'Audit finding created successfully',
            data: finding
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }
};

const getAllFindings = async (req, res) => {

    try {

        const findings = await findingService.getAllFindings();

        res.status(200).json({
            success: true,
            data: findings
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }
};

module.exports = {
    createFinding,
    getAllFindings
};