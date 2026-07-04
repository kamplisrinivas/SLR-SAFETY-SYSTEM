const trainingService =
  require("./training.service");

  const { bulkAttendanceSchema } = require("./training.validation");

const {
  createTrainingSchema,
  attendanceSchema
} = require("./training.validation");

// ======================
// CREATE TRAINING
// ======================
const createTraining =
  async (req, res) => {

  try {

    const { error } =
      createTrainingSchema.validate(
        req.body
      );

    if (error) {

      return res.status(400).json({
        success: false,
        message:
          error.details[0].message
      });
    }

    const data =
      await trainingService.createTraining(
        req.body,
        req.user.id
      );

    return res.status(201).json({

      success: true,

      message:
        "Training created successfully",

      data
    });

  } catch (err) {

    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// ======================
// GET ALL
// ======================
const getAllTrainings =
  async (req, res) => {

  try {

    const data =
      await trainingService.getAllTrainings();

    return res.status(200).json({
      success: true,
      data
    });

  } catch (err) {

    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// ======================
// MARK ATTENDANCE
// ======================
const markAttendance =
  async (req, res) => {

  try {

    const { error } =
      attendanceSchema.validate(
        req.body
      );

    if (error) {

      return res.status(400).json({
        success: false,
        message:
          error.details[0].message
      });
    }

    const data =
      await trainingService.markAttendance(
        req.params.id,
        req.body,
        req.user.id
      );

    return res.status(200).json({

      success: true,

      message:
        "Attendance updated",

      data
    });

  } catch (err) {

    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// ======================
// REPORT
// ======================
const getTrainingReport =
  async (req, res) => {

  try {

    const data =
      await trainingService.getTrainingReport(
        req.params.id
      );

    return res.status(200).json({
      success: true,
      data
    });

  } catch (err) {

    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

const bulkSaveAttendance = async (req, res) => {
  try {
    const { error } = bulkAttendanceSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }

    const data = await trainingService.bulkSaveAttendance(req.body.records, req.user.id);

    return res.status(200).json({ success: true, message: "Attendance saved", data });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};


// ======================
// ADDED: EMPLOYEE TRAINING STATS (percentage per employee across all programs)
// ======================
const getEmployeeTrainingStats = async (req, res) => {
  try {
    const data = await trainingService.getEmployeeTrainingStats();

    return res.status(200).json({
      success: true,
      data
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

module.exports = {

  createTraining,

  getAllTrainings,

  markAttendance,

  getTrainingReport,

  bulkSaveAttendance, 

  getEmployeeTrainingStats
};