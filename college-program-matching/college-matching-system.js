const fs = require("fs");
const path = require("path");

/**
 * Convert INR to USD using exchange rate of 85 INR = 1 USD
 * @param {number} inrAmount - Amount in Indian Rupees
 * @returns {number} Amount in US Dollars
 */
function convertInrToUsd(inrAmount) {
  return inrAmount / 85.0;
}

/**
 * Convert USD to INR using exchange rate of 85 INR = 1 USD
 * @param {number} usdAmount - Amount in US Dollars
 * @returns {number} Amount in Indian Rupees
 */
function convertUsdToInr(usdAmount) {
  return usdAmount * 85.0;
}

/**
 * Matches college programs to a student profile based on filters and preference order.
 * @param {Object} studentProfile - Object containing student data
 * @param {Array} collegePrograms - Array of college program objects
 * @returns {Array} List of matched programs with required fields, sorted by preference order
 */
function matchCollegePrograms(studentProfile, collegePrograms) {
  // 1. Exam requirements: filter out programs where student does not meet required exam(s)
  function getStudentExamScore(exam) {
    // exam: 'gre', 'ielts', etc. Student keys are like 'gre_score', 'ielts_score', etc.
    return studentProfile[`${exam}_score`];
  }

  function passesExamRequirements(program) {
    const examReqs = program.exam_requirements || {};
    for (const [exam, req] of Object.entries(examReqs)) {
      if (req.required) {
        const studentScore = getStudentExamScore(exam);
        if (studentScore === null || studentScore === undefined) {
          return false;
        }
        const minScore = req.min_score;
        if (
          minScore !== null &&
          minScore !== undefined &&
          studentScore < minScore
        ) {
          return false;
        }
      }
    }
    return true;
  }

  let filteredPrograms = collegePrograms.filter(passesExamRequirements);

  // 2. Other filters (country, degree type, program category, budget, etc.)
  function passesOtherFilters(program) {
    // Country
    if (studentProfile.target_country && program.country_code) {
      if (
        program.country_code.toLowerCase() !==
        studentProfile.target_country.toLowerCase()
      ) {
        return false;
      }
    }

    // Degree type
    if (studentProfile.target_degree_type && program.program_degree_type) {
      if (
        program.program_degree_type.toLowerCase() !==
        studentProfile.target_degree_type.toLowerCase()
      ) {
        return false;
      }
    }

    // Program category
    if (studentProfile.target_program_category && program.program_category) {
      if (
        program.program_category.toLowerCase() !==
        studentProfile.target_program_category.toLowerCase()
      ) {
        return false;
      }
    }

    // Budget (tution_fees_budget_per_year >= tution_fee_per_year_numeric)
    // Convert INR to USD for comparison
    if (
      studentProfile.tution_fees_budget_per_year &&
      program.tution_fee_per_year_numeric
    ) {
      const studentBudgetUsd = convertInrToUsd(
        studentProfile.tution_fees_budget_per_year
      );
      if (program.tution_fee_per_year_numeric > studentBudgetUsd) {
        return false;
      }
    }

    // Language of instruction (optional, only if provided)
    if (studentProfile.language_of_instruction && program.language_for_course) {
      if (
        program.language_for_course.toLowerCase() !==
        studentProfile.language_of_instruction.toLowerCase()
      ) {
        return false;
      }
    }

    return true;
  }

  filteredPrograms = filteredPrograms.filter(passesOtherFilters);

  // 3. Sorting by preference_order (descending priority)
  const preferenceOrder = studentProfile.preference_order || [];

  // Map schema names to program dict keys
  const preferenceKeyMap = {
    tution_fees_budget_per_year: "tution_fee_per_year_numeric",
    program_duration: "program_duration_years_numeric",
    work_exp_required: "work_exp_required_numeric",
    placement_rate: "placement_rate_after_course_numeric",
    university_ranking: "ranking_within_country",
    scholarship_availability: "scholarship_availability",
    language_of_instruction: "language_for_course",
  };

  function getSortKey(program) {
    const keyList = [];
    for (const pref of preferenceOrder) {
      const progKey = preferenceKeyMap[pref];
      const val = program[progKey];

      if (pref === "tution_fees_budget_per_year") {
        // Lower fees are better
        keyList.push(val !== null && val !== undefined ? val : Infinity);
      } else if (pref === "work_exp_required") {
        // Lower work experience required is better
        keyList.push(val !== null && val !== undefined ? val : Infinity);
      } else if (pref === "university_ranking") {
        // Lower ranking number is better (1 is better than 10)
        keyList.push(val !== null && val !== undefined ? val : Infinity);
      } else if (pref === "scholarship_availability") {
        // True first
        keyList.push(val ? 0 : 1);
      } else if (pref === "language_of_instruction") {
        // Match student's language first
        const lang = (
          studentProfile.language_of_instruction || ""
        ).toLowerCase();
        keyList.push(val && val.toLowerCase() === lang ? 0 : 1);
      } else {
        // Higher is better (placement_rate, program_duration)
        keyList.push(val !== null && val !== undefined ? -val : -Infinity);
      }
    }
    return keyList;
  }

  if (preferenceOrder.length > 0) {
    filteredPrograms.sort((a, b) => {
      const keyA = getSortKey(a);
      const keyB = getSortKey(b);

      for (let i = 0; i < keyA.length; i++) {
        if (keyA[i] < keyB[i]) return -1;
        if (keyA[i] > keyB[i]) return 1;
      }
      return 0;
    });
  }

  // 4. Prepare response with required fields
  const result = [];
  for (const p of filteredPrograms) {
    result.push({
      id: p.id,
      program_name: p.program_name,
      university_name: p.university_name,
      university_logo_url: p.university_logo_url,
      country_code: p.country_code,
      language_of_instruction: p.language_for_course,
      tution_fee_per_year_numeric: p.tution_fee_per_year_numeric,
      tution_fee_per_year_inr:
        p.tution_fee_per_year_numeric !== null &&
        p.tution_fee_per_year_numeric !== undefined
          ? convertUsdToInr(p.tution_fee_per_year_numeric)
          : null,
      acceptance_rate_numeric: p.acceptance_rate_numeric,
      placement_rate_after_course_numeric:
        p.placement_rate_after_course_numeric,
      scholarship_availability: p.scholarship_availability,
      program_category: p.program_category,
    });
  }

  return result;
}

/**
 * Load and match college programs for a student
 * @param {string} studentId - ID of the student (index in student data array)
 * @returns {Array} Matched college programs
 * @deprecated
 */
function loadAndMatchPrograms(studentId = 0) {
  try {
    // Load student profile data
    const studentDataPath = path.join(
      __dirname,
      "data",
      "student-profile-data.json"
    );
    const studentProfiles = JSON.parse(
      fs.readFileSync(studentDataPath, "utf8")
    );

    if (studentId >= studentProfiles.length) {
      throw new Error(
        `Student ID ${studentId} not found. Available students: 0-${
          studentProfiles.length - 1
        }`
      );
    }

    const studentProfile = studentProfiles[studentId];

    // Load college programs data
    const collegeDataPath = path.join(
      __dirname,
      "data",
      "college-programs-data.json"
    );
    const collegePrograms = JSON.parse(
      fs.readFileSync(collegeDataPath, "utf8")
    );

    // Match programs
    const matchedPrograms = matchCollegePrograms(
      studentProfile,
      collegePrograms
    );

    return {
      student: studentProfile,
      matchedPrograms: matchedPrograms,
      totalMatches: matchedPrograms.length,
    };
  } catch (error) {
    console.error("Error loading and matching programs:", error.message);
    throw error;
  }
}

module.exports = {
  convertInrToUsd,
  convertUsdToInr,
  matchCollegePrograms,
  loadAndMatchPrograms,
};
