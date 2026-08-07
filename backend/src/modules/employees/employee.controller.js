const prisma = require("../../config/db");
const bcrypt = require("bcryptjs");

const employeeService = require("./employee.service");

const DEFAULT_PASSWORD = "SLR@2026";

/**
 * GET EMPLOYEES
 */
const getEmployees = async (req, res) => {
    try {

        const employees = await prisma.employee.findMany({
            select: {
                id: true,
                employeeId: true,
                name: true,
                departmentId: true,
                designation: true,
            },
            orderBy: {
                name: "asc"
            }
        });

        res.json({ data: employees });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: "Failed to fetch employees"
        });
    }
};

/**
 * CREATE EMPLOYEE + USER
 */
const createEmployee = async (req, res) => {
  try {

    // 👇 ADD THIS FIRST
    console.log("REQ BODY =>", req.body);

    const { employeeId, name, departmentId, designation, email } = req.body;

    // 👇 ADD THIS SECOND (after destructuring)
    console.log("DATA SENT TO PRISMA =>", {
      employeeId,
      name,
      departmentId,
      designation
    });

    if (!employeeId || !name) {
      return res.status(400).json({
        success: false,
        message: "employeeId and name are required"
      });
    }

    const employee = await prisma.employee.create({
      data: {
        employeeId,
        name,
        departmentId,
        designation
      }
    });

    console.log("CREATED EMPLOYEE =>", employee);

    return res.status(201).json({
      success: true,
      data: employee
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      error: err.message
    });
  }
};


const getAllEmployees = async (req, res) => {
  try {
    const data = await employeeService.getAllEmployees();
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const getDepartmentEmployees = async (req, res) => {

    const employees =
        await prisma.user.findMany({

            where: {

                departmentId: req.user.departmentId,

                role: "EMPLOYEE",

            },

            orderBy: {

                name: "asc",

            },

        });

    res.json({

        success: true,

        data: employees,

    });

};

module.exports = {
    getEmployees,
    getAllEmployees,
    createEmployee,
    getDepartmentEmployees,
};