const prisma = require("../../config/db");

const getLocations = async (req, res) => {
  try {
    const locations = await prisma.location.findMany({
      orderBy: {
        name: "asc",
      },
    });

    res.status(200).json({
      success: true,
      data: locations,
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: "Failed to fetch locations",
    });
  }
};

module.exports = {
  getLocations,
};