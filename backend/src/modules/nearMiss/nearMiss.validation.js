const Joi = require("joi");

const createNearMissSchema = Joi.object({
  reportType: Joi.string().required(),

  category: Joi.string().required(),

  investigationRequirement: Joi.string()
    .valid("REQUIRED", "NOT_REQUIRED")
    .required(),

  // Location can be a real Location ID OR empty when "Other" is selected
  locationId: Joi.string().allow("", null),

  locationOther: Joi.string().allow("", null),

  eventDate: Joi.date().required(),

  hazardDetails: Joi.string().required(),

  causeDetails: Joi.string().allow("", null),

  preventionAction: Joi.string().allow("", null),

  departmentId: Joi.string().required(),

  // Section
  sectionId: Joi.string().allow("", null),

  sectionOther: Joi.string().allow("", null),

  // Division
  divisionId: Joi.string().allow("", null),

  severity: Joi.string().required(),

  incidentPhotos: Joi.array()
    .items(Joi.string())
    .default([]),

  closurePhotos: Joi.array()
    .items(Joi.string())
    .default([]),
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