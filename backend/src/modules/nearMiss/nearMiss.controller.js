const nearMissService = require('./nearMiss.service');

const {
    createNearMissSchema
} = require('./nearMiss.validation');

const createNearMiss = async (req, res) => {

    try {

        // File attachment handling
       if (req.files?.incidentPhotos) {
  req.body.incidentPhotos = req.files.incidentPhotos.map(
    (file) => file.path
  );
}

if (req.files?.closurePhotos) {
  req.body.closurePhotos = req.files.closurePhotos.map(
    (file) => file.path
  );
}

        // Validation
        const { error } = createNearMissSchema.validate(req.body);

        if (error) {

            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        // Create Near Miss
        const nearMiss = await nearMissService.createNearMiss(
            req.body,
            req.user.id
        );

        return res.status(201).json({

            success: true,

            message: 'Near Miss reported successfully',

            data: nearMiss
        });

    } catch (err) {

        console.error('CREATE_NEAR_MISS_ERROR:', err);

        return res.status(500).json({

            success: false,

            message: err.message || 'Internal server error'
        });
    }
};

const getAllNearMisses = async (req, res) => {

    try {

        const data = await nearMissService.getAllNearMisses(req.query);

        res.status(200).json({
            success: true,
            data
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }
};

const getNearMissStats = async (req, res) => {
  try {
    console.log("Stats API called");

    const data = await nearMissService.getNearMissStats();

    console.log("Stats:", data);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log("STATS ERROR:", err);

    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

module.exports = {
    createNearMiss,
    getAllNearMisses,
    getNearMissStats
};