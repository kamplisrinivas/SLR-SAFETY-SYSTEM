const Joi = require('joi');

const createAuditSchema = Joi.object({

    nearMissId: Joi.string().required(),

    title: Joi.string().required(),

    description: Joi.string().allow('', null),

    auditDate: Joi.date().required(),

    targetDate: Joi.date().allow(null),

    priority: Joi.string().required(),

    department: Joi.string().required()
});

module.exports = {
    createAuditSchema
};