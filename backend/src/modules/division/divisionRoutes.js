const router = require("express").Router();

const {
  getDivisions
} = require("./divisionController");


router.get("/", getDivisions);


module.exports = router;