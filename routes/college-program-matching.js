const express = require("express");
const router = express.Router();
const {
  matchCollegePrograms,
} = require("../college-program-matching/college-matching-system");
const {
  safeValidateStudentProfile,
} = require("../college-program-matching/schemas/student-profile");
const collegePrograms = require("../college-program-matching/data/college-programs-data.json");

/**
 * POST /api/college-program-matching
 * Match college programs for a student profile
 * Body: { studentProfile: Object }
 */
router.post("/", async (req, res) => {
  try {
    const { studentProfile } = req.body;

    // Validate required fields
    if (!studentProfile) {
      return res.status(400).json({
        success: false,
        message: "Student profile is required",
        error: "MISSING_STUDENT_PROFILE",
      });
    }

    // Validate student profile data using Valibot schema
    const validation = safeValidateStudentProfile(studentProfile);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid student profile data",
        error: "VALIDATION_ERROR",
        details: validation.error,
      });
    }

    // Use validated data
    const validatedStudentProfile = validation.data;

    let matchedPrograms;

    // Use provided college programs
    matchedPrograms = matchCollegePrograms(
      validatedStudentProfile,
      collegePrograms
    );

    res.json({
      success: true,
      data: {
        student: validatedStudentProfile,
        matchedPrograms: matchedPrograms,
        totalMatches: matchedPrograms.length,
        timestamp: new Date().toISOString(),
      },
      message: `Successfully matched ${matchedPrograms.length} college programs`,
    });
  } catch (error) {
    console.error("Error in college program matching:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error during college program matching",
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
});

module.exports = router;
