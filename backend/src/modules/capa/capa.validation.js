const Joi = require("joi");

const createCAPASchema = Joi.object({
  auditFindingId: Joi.string().allow(null, ""),
  nearMissId: Joi.string().allow(null, ""),
  auditInspectionId: Joi.string().allow(null, ""),
  sourceType: Joi.string().valid("AUDIT", "NEAR_MISS", "AUDIT_INSPECTION").required(),
  actionTitle: Joi.string().required(),
  actionDescription: Joi.string().allow("", null),
  assignedToId: Joi.string().required(),
  dueDate: Joi.date().required(),
  attachment: Joi.string().allow("", null),
  source: Joi.string().allow("", null)   // ✅ add this line
});

module.exports = {
  createCAPASchema
};