
const express = require("express");

const {
  getExposure,
} = require("../controllers/exposureController");

const router = express.Router();

// Get exposure for a particular asset
router.get("/:asset", getExposure);

module.exports = router;
