const nearMissService = require('./nearMiss.service');

const {
  createNearMissSchema,
  respondNearMissSchema,
} = require('./nearMiss.validation');

const createNearMiss = async (req, res) => {
  try {
    // File attachment handling
    if (req.files?.incidentPhotos) {
      req.body.incidentPhotos = req.files.incidentPhotos.map((file) => file.path);
    }

    if (req.files?.closurePhotos) {
      req.body.closurePhotos = req.files.closurePhotos.map((file) => file.path);
    }

    // Validation
    const { error } = createNearMissSchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    // Create Near Miss
    const nearMiss = await nearMissService.createNearMiss(req.body, req.user.id);

    return res.status(201).json({
      success: true,
      message: 'Near Miss reported successfully',
      data: nearMiss,
    });
  } catch (err) {
    console.error('CREATE_NEAR_MISS_ERROR:', err);

    return res.status(500).json({
      success: false,
      message: err.message || 'Internal server error',
    });
  }
};

const getAllNearMisses = async (req, res) => {
  try {

    console.log("===== LOGGED IN USER =====");
    console.log(req.user);
    
    const data = await nearMissService.getAllNearMisses(
  req.query,
  req.user
);

    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const getNearMissStats = async (req, res) => {
  try {
    console.log('Stats API called');

    const data = await nearMissService.getNearMissStats();

    console.log('Stats:', data);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log('STATS ERROR:', err);

    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const getNearMissById = async (req, res) => {
  try {
    const data = await nearMissService.getNearMissById(req.params.id);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    return res.status(err.status || 500).json({
      success: false,
      message: err.message || 'Internal server error',
    });
  }
};

const respondToNearMiss = async (req, res) => {
  try {
    // Convert uploaded files into req.body
    if (req.files?.closurePhotos) {
      req.body.closurePhotos = req.files.closurePhotos.map(
        (file) => file.path
      );
    }

    const { error } = respondNearMissSchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    const { id } = req.params;

    const capa = await nearMissService.respondToNearMiss(
      id,
      req.user.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Response submitted",
      data: capa,
    });
  } catch (err) {
    return res.status(err.status || 500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
};

const getNearMissLog = async (req, res) => {
  try {
    const { id } = req.params;

    const data = await nearMissService.getNearMissLog(id);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    return res.status(err.status || 500).json({
      success: false,
      message: err.message || 'Internal server error',
    });
  }
};

const reviewNearMiss = async (req, res) => {
  try {
    const result = await nearMissService.reviewNearMiss(
      req.params.id,
      req.user.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Review completed successfully",
      data: result,
    });
  } catch (err) {
    console.error("REVIEW ERROR:", err);

    return res.status(err.status || 500).json({
      success: false,
      message: err.message,
    });
  }
};

module.exports = {
  createNearMiss,
  getAllNearMisses,
  getNearMissStats,
  getNearMissById,
  respondToNearMiss,
  getNearMissLog,
  reviewNearMiss,
};