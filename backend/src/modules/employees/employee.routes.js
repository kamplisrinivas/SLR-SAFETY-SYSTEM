// const express = require("express");
// const router = express.Router();

// const { getEmployees } = require("./employee.controller");

// router.get("/", getEmployees);
// // routes/employee.routes.js

// router.get("/", async (req, res) => {
//   try {
//     const employees = await prisma.employee.findMany({
//       include: {
//         department: true, // important for UI
//       },
//       orderBy: { name: "asc" },
//     });

//     res.json({ data: employees });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Failed to fetch employees" });
//   }
// });

// module.exports = router;

const express = require("express");
const router = express.Router();
const controller = require("./employee.controller");
const { authenticate } = require("../auth/auth.middleware");


const {
  getEmployees,
  createEmployee
} = require("./employee.controller");

router.get("/", authenticate, controller.getAllEmployees);
// GET all employees
// router.get("/", getEmployees);

// CREATE employee
router.post("/", createEmployee);

module.exports = router;