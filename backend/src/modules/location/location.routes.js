const express = require("express");

const router = express.Router();

const controller = require("./location.controller");

const { authenticate } = require("../auth/auth.middleware");

router.get("/", controller.getLocations);

module.exports = router;