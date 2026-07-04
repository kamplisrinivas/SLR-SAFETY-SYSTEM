const Joi = require("joi");

const createTrainingSchema = Joi.object({
  trainingMasterId: Joi.string().required(),
  trainingDate: Joi.date().required(),
  venue: Joi.string().allow("", null),
  trainerName: Joi.string().allow("", null),
  remarks: Joi.string().allow("", null), // ADDED
  departmentIds: Joi.array().items(Joi.string()).required(),
});

const attendanceSchema = Joi.object({
  employeeId: Joi.string().required(),
  applicable: Joi.boolean().required(),
  attended: Joi.boolean().required(),
  remarks: Joi.string().allow("", null),
});

const bulkAttendanceSchema = Joi.object({
  records: Joi.array()
    .items(
      Joi.object({
        employeeId: Joi.string().required(),
        trainingProgramId: Joi.string().required(),
        applicable: Joi.boolean().default(false),
        attended: Joi.boolean().default(false),
      })
    )
    .min(1)
    .required(),
});

module.exports = {
  createTrainingSchema,
  attendanceSchema,
  bulkAttendanceSchema,
};