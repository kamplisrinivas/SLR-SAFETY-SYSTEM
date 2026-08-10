const prisma = require("../../config/db");

exports.getNotifications = async (req, res) => {
  try {
    const employee = await prisma.employee.findUnique({
      where: {
        employeeId: req.user.employeeId,
      },
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    const notifications = await prisma.notification.findMany({
      where: {
        userName: employee.name,
        isRead: false, // IMPORTANT
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json({
      success: true,
      data: notifications,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.markNotificationAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await prisma.notification.update({
      where: {
        id,
      },
      data: {
        isRead: true,
      },
    });

    res.json({
      success: true,
      data: notification,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};