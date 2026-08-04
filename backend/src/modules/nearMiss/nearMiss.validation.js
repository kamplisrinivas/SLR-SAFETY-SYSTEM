const Joi = require('joi');

const createNearMissSchema = Joi.object({
  reportType: Joi.string().required(),

  category: Joi.string().required(),

  investigationRequirement: Joi.string().valid('REQUIRED', 'NOT_REQUIRED').required(),

  locationId: Joi.string().required(),

  eventDate: Joi.date().required(),

  hazardDetails: Joi.string().required(),

  causeDetails: Joi.string().allow('', null),

  preventionAction: Joi.string().allow('', null),

  departmentId: Joi.string().required(),

  sectionId: Joi.string().allow('', null),

  divisionId: Joi.string().allow('', null),

  severity: Joi.string().required(),

  incidentPhotos: Joi.array().items(Joi.string()).default([]),

  closurePhotos: Joi.array().items(Joi.string()).default([]),
});

const respondNearMissSchema = Joi.object({
  correctiveAction: Joi.string().required(),

  remark: Joi.string().allow("", null),

  markComplete: Joi.boolean().default(false),

  closurePhotos: Joi.array()
    .items(Joi.string())
    .default([]),
});

module.exports = {
  createNearMissSchema,
  respondNearMissSchema,
};