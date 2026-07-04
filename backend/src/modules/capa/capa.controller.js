const capaService = require('./capa.service');

const {
  createCAPASchema
} = require('./capa.validation');

const {
  hasPermission
} = require('./utils/capa.permission');

// --------------------
// CREATE CAPA
// --------------------
const createCAPA = async (req, res) => {

  try {

    const { error } =
      createCAPASchema.validate(req.body);

    if (error) {

      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    // Permission Check
    if (
      !hasPermission(
        req.user.role,
        'CREATE'
      )
    ) {

      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const capa =
      await capaService.createCAPA(
        req.body,
        req.user.id
      );

    return res.status(201).json({

      success: true,

      message:
        'CAPA created successfully',

      data: capa
    });

  } catch (err) {

    console.log(err);

    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// --------------------
// GET ALL CAPAs
// --------------------
const getAllCAPAs = async (req, res) => {

  try {

    const data =
      await capaService.getAllCAPAs();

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

// --------------------
// GET SINGLE CAPA
// --------------------
const getCAPAById = async (req, res) => {

  try {

    const { id } = req.params;

    const capa =
      await capaService.getCAPAById(id);

    if (!capa) {

      return res.status(404).json({
        success: false,
        message: 'CAPA not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: capa
    });

  } catch (err) {

    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// --------------------
// UPDATE STATUS
// --------------------
const updateCAPAStatus = async (
  req,
  res
) => {

  try {

    const { id } = req.params;

    const { status } = req.body;

    // VERIFY PERMISSION
    if (
      status === 'VERIFIED' &&
      !hasPermission(
        req.user.role,
        'VERIFY'
      )
    ) {

      return res.status(403).json({
        success: false,
        message:
          'Only Safety Auditor can verify'
      });
    }

    // CLOSE PERMISSION
    if (
      status === 'CLOSED' &&
      !hasPermission(
        req.user.role,
        'CLOSE'
      )
    ) {

      return res.status(403).json({
        success: false,
        message:
          'Only HOD can close CAPA'
      });
    }

    const capa =
      await capaService.updateCAPAStatus(
        id,
        status,
        req.user
      );

    return res.status(200).json({

      success: true,

      message:
        'CAPA status updated',

      data: capa
    });

  } catch (err) {

    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// --------------------
// GET STATS
// --------------------
const getCAPAStats = async (
  req,
  res
) => {

  try {

    const stats =
      await capaService.getCAPAStats();

    return res.status(200).json({
      success: true,
      data: stats
    });

  } catch (err) {

    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// --------------------
// GET HISTORY
// --------------------
const getCAPAHistory = async (
  req,
  res
) => {

  try {

    const { id } = req.params;

    const history =
      await capaService.getCAPAHistory(id);

    return res.status(200).json({
      success: true,
      data: history
    });

  } catch (err) {

    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// --------------------
// EXPORTS
// --------------------
module.exports = {

  createCAPA,

  getAllCAPAs,

  getCAPAById,

  updateCAPAStatus,

  getCAPAStats,

  getCAPAHistory
};