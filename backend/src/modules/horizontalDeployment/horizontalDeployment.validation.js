const Joi = require("joi");

const assignHorizontalDeploymentSchema = Joi.object({
  capaId: Joi.string().required(),

  divisionId: Joi.string().allow("", null),

  departmentIds: Joi.array()
  .items(Joi.string())
  .min(1)
  .required(),

  sectionIds: Joi.array()
    .items(Joi.string())
    .min(1)
    .required(),

  caution: Joi.string().required(),
});

module.exports = {
  assignHorizontalDeploymentSchema,
};