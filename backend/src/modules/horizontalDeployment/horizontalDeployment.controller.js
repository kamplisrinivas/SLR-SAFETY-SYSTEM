const horizontalDeploymentService = require("./horizontalDeployment.service");

const {
  assignHorizontalDeploymentSchema,
  respondDeploymentSchema,
  approveDeploymentSchema,
} = require("./horizontalDeployment.validation");

// ========================================
// Assign Horizontal Deployment
// ========================================
const assignHorizontalDeployment = async (req, res) => {
  try {
    const { error } = assignHorizontalDeploymentSchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Only Admin can assign Horizontal Deployment",
      });
    }

    const deployment =
      await horizontalDeploymentService.assignHorizontalDeployment(
        req.body,
        req.user
      );

    return res.status(201).json({
      success: true,
      message: "Horizontal Deployment assigned successfully.",
      data: deployment,
    });
  } catch (err) {
    console.error("Horizontal Deployment Error:", err);

    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ========================================
// Get Deployments by CAPA
// ========================================
const getDeploymentsByCAPA = async (req, res) => {
  try {
    const { capaId } = req.params;

    const deployments =
      await horizontalDeploymentService.getDeploymentsByCAPA(capaId);

    return res.status(200).json({
      success: true,
      data: deployments,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ========================================
// Delete Deployment
// ========================================
const deleteDeployment = async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Only Admin can delete Horizontal Deployment",
      });
    }

    await horizontalDeploymentService.deleteDeployment(id);

    return res.status(200).json({
      success: true,
      message: "Horizontal Deployment deleted successfully.",
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ========================================
// Respond to Deployment (Department side)
// ========================================
const respondDeployment = async (req, res) => {
  try {
    // NEW: was previously skipped entirely
    const { error } = respondDeploymentSchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    const deployment = await horizontalDeploymentService.respondDeployment(
      req.params.id,
      req.body,
      req.user
    );

    return res.json({
      success: true,
      data: deployment,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ========================================
// Admin Approval
// ========================================
const approveDeployment = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN" && req.user.role !== "SAFETY_ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Only Admin can approve deployment",
      });
    }

    const { error } = approveDeploymentSchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    const deployment = await horizontalDeploymentService.approveDeployment(
      req.params.id,
      req.body,
      req.user
    );

    return res.json({
      success: true,
      message: "Deployment approval updated successfully.",
      data: deployment,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const getDeploymentById = async (req, res) => {
  try {
    const deployment = await horizontalDeploymentService.getDeploymentById(
      req.params.id
    );

    return res.json({
      success: true,
      data: deployment,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const assignEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const { employeeId } = req.body;

    const result = await horizontalDeploymentService.assignEmployee(
      id,
      employeeId,
      req.user.id
    );

    return res.json({
      success: true,
      message: "Employee assigned successfully",
      data: result,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

module.exports = {
  assignHorizontalDeployment,
  getDeploymentsByCAPA,
  approveDeployment,
  deleteDeployment,
  respondDeployment,
  getDeploymentById,
  assignEmployee,
};