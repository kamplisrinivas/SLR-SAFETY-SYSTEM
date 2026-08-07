const express = require("express");
const router = express.Router();
const controller = require("./employee.controller");
const { authenticate, authorize } = require("../auth/auth.middleware"); // authorize was missing

// GET all employees
router.get("/", authenticate, controller.getAllEmployees);

// CREATE employee
router.post("/", controller.createEmployee);

router.get(
  "/department",
  authenticate,
  authorize("HOD", "ADMIN", "MANAGEMENT"),
  controller.getDepartmentEmployees // was: employeeController.getDepartmentEmployees (undefined var)
);

module.exports = router;