const Joi = require("joi");

const assignHorizontalDeploymentSchema = Joi.object({
  capaId: Joi.string().required(),
  divisionId: Joi.string().allow("", null),
  departmentIds: Joi.array().items(Joi.string()).min(1).required(),
  sectionIds: Joi.array().items(Joi.string()).min(1).required(),
  caution: Joi.string().allow("").default(""),
});

const respondDeploymentSchema = Joi.object({
  responseStatus: Joi.string()
    .valid("ACCEPTED", "COMPLETED", "REJECTED")
    .required(),

  actionTaken: Joi.string().allow("", null),

  responseRemark: Joi.string().allow("", null),

  completionDate: Joi.date().allow(null, ""),

  completionPhotos: Joi.any().allow(null),
});

const approveDeploymentSchema = Joi.object({
  approvalStatus: Joi.string().valid("APPROVED", "REJECTED").required(),

  adminRemark: Joi.string().allow("", null),
});

module.exports = {
  assignHorizontalDeploymentSchema,
  respondDeploymentSchema,
  approveDeploymentSchema,
};