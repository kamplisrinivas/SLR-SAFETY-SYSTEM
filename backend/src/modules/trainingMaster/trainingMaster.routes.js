const express = require("express");
const router = express.Router();

const controller = require("./trainingMaster.controller");

// PUBLIC OR PROTECTED (your choice)
router.get("/", controller.getAllTrainingMasters);

module.exports = router;