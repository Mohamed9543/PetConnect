const express = require("express");
const upload = require("../middleware/upload");
const validate = require("../middleware/validate");
const { protect, optionalAuth } = require("../middleware/auth");
const { createReportValidator, updateReportValidator } = require("../validators/reportValidators");
const {
  getReports,
  getLostReports,
  getFoundReports,
  getMyReports,
  getReportById,
  getReportMatches,
  createReport,
  updateReport,
  deleteReport,
} = require("../controllers/reportController");

const router = express.Router();

router.get("/", optionalAuth, getReports);
router.get("/lost", optionalAuth, getLostReports);
router.get("/found", optionalAuth, getFoundReports);
router.get("/mine", protect, getMyReports);
router.get("/:id", optionalAuth, getReportById);
router.get("/:id/matches", optionalAuth, getReportMatches);
router.post("/", protect, upload.array("images", 6), createReportValidator, validate, createReport);
router.put("/:id", protect, updateReportValidator, validate, updateReport);
router.delete("/:id", protect, deleteReport);

module.exports = router;
