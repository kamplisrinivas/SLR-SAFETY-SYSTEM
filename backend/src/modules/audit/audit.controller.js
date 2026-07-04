const auditService = require('./audit.service');

const {
    createAuditSchema
} = require('./audit.validation');

const createAudit = async (req, res) => {

    try {

        const { error } = createAuditSchema.validate(req.body);

        if (error) {

            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        const audit = await auditService.createAudit(
            req.body,
            req.user.id
        );

        res.status(201).json({
            success: true,
            message: 'Audit created successfully',
            data: audit
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }
};

const getAllAudits = async (req, res) => {

    try {

        const audits = await auditService.getAllAudits();

        res.status(200).json({
            success: true,
            data: audits
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }
};

module.exports = {
    createAudit,
    getAllAudits
};