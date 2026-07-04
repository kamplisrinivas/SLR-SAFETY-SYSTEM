const prisma = require('../../config/db');

const getAllDepartments = async () => {
  return await prisma.department.findMany({
    orderBy: { name: 'asc' }
  });
};

const createDepartment = async (data) => {
  return await prisma.department.create({
    data: {
      name: data.name
    }
  });
};

module.exports = {
  getAllDepartments,
  createDepartment
};