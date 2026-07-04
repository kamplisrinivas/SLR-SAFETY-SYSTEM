const express = require("express");
const router = express.Router();

const {
  getSections,
  createSection,
} = require("./section.controller");

router.get("/", getSections);
router.post("/", createSection);

module.exports = router;