const prisma = require("../../config/db");

const getAllTrainingMasters = async (req, res) => {
  try {
    const data = await prisma.trainingMaster.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" }
    });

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
  getAllTrainingMasters
};