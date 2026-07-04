// employee.service.js
const prisma = require("../../config/db");

const getAllEmployees = async () => {
  return prisma.employee.findMany({
    include: { department: true },
    orderBy: { name: "asc" },
  });
};

module.exports = { getAllEmployees };