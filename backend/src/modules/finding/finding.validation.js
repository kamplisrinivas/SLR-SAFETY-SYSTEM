const Joi = require('joi');

const createFindingSchema = Joi.object({

    auditId: Joi.string().required(),

    finding: Joi.string().required(),

    rootCause: Joi.string().allow('', null),

    correctiveAction: Joi.string().allow('', null),

    responsiblePerson: Joi.string().allow('', null),

    targetDate: Joi.date().allow(null)
});

module.exports = {
    createFindingSchema
};