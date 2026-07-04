const prisma = require("../../config/db");

exports.getSections = async (req, res) => {
  try {
    const sections = await prisma.section.findMany({
      include: {
        department: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    res.json({
      success: true,
      data: sections,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch sections",
    });
  }
};

exports.createSection = async (req, res) => {
  try {
    const { name, departmentId } = req.body;

    const section = await prisma.section.create({
      data: {
        name,
        departmentId,
      },
    });

    res.status(201).json({
      success: true,
      data: section,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to create section",
    });
  }
};