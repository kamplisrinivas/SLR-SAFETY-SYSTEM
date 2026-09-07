const prisma = require('../../config/db');

const getAllDepartments = async () => {
  const departments = await prisma.department.findMany({
    orderBy: { name: 'asc' }
  });

  console.log("DEPARTMENT COUNT:", departments.length);
  console.log("DEPARTMENTS:", departments);

  return departments;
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