import * as v from "valibot";

// Enum schemas for predefined values
const AspirationSchema = v.picklist([
  "study abroad",
  "work abroad",
  "study abroad + work abroad",
  "migration",
]);
const TargetCountrySchema = v.picklist([
  "USA",
  "Canada",
  "UK",
  "Australia",
  "Germany",
  "France",
  "Netherlands",
  "Ireland",
  "New Zealand",
  "Singapore",
]);
const ProgramCategorySchema = v.picklist([
  "Computer Science & IT",
  "Business",
  "Engineering & Technology",
  "Life Sciences & Health",
  "Arts & Humanities",
  "Social Sciences",
  "Natural Sciences",
  "Medicine",
  "Law",
  "Education",
]);
const DegreeTypeSchema = v.picklist([
  "Bachelors",
  "Masters",
  "PhD",
  "Diploma",
  "Certificate",
]);
const Class12StreamSchema = v.picklist([
  "medical",
  "non-medical",
  "commerce with maths",
  "commerce without maths",
  "arts",
  "other",
]);
const ExamTypeSchema = v.picklist([
  "SAT",
  "ACT",
  "IELTS",
  "TOEFL",
  "PTE",
  "GMAT",
  "GRE",
  "Duolingo",
]);
const LanguageSchema = v.picklist([
  "english",
  "german",
  "french",
  "spanish",
  "italian",
  "dutch",
  "other",
]);
const TrafficSourceSchema = v.picklist([
  "Google Search",
  "Facebook",
  "Instagram",
  "LinkedIn",
  "YouTube",
  "Reference of a friend/colleague",
  "other",
]);

// Preference order schema - array of specific preference keys
const PreferenceKeySchema = v.picklist([
  "tution_fees_budget_per_year",
  "program_duration",
  "work_exp_required",
  "placement_rate",
  "university_ranking",
  "scholarship_availability",
  "language_of_instruction",
]);

// Score schemas with appropriate ranges - allow null or valid numbers
const SATScoreSchema = v.optional(
  v.union([
    v.null_(),
    v.pipe(v.number(), v.integer(), v.minValue(400), v.maxValue(1600)),
  ])
);
const ACTScoreSchema = v.optional(
  v.union([
    v.null_(),
    v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(36)),
  ])
);
const IELTSScoreSchema = v.optional(
  v.union([v.null_(), v.pipe(v.number(), v.minValue(0), v.maxValue(9))])
);
const TOEFLScoreSchema = v.optional(
  v.union([
    v.null_(),
    v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(120)),
  ])
);
const PTEScoreSchema = v.optional(
  v.union([
    v.null_(),
    v.pipe(v.number(), v.integer(), v.minValue(10), v.maxValue(90)),
  ])
);
const GMATScoreSchema = v.optional(
  v.union([
    v.null_(),
    v.pipe(v.number(), v.integer(), v.minValue(200), v.maxValue(800)),
  ])
);
const GREScoreSchema = v.optional(
  v.union([
    v.null_(),
    v.pipe(v.number(), v.integer(), v.minValue(260), v.maxValue(340)),
  ])
);
const DuolingoScoreSchema = v.optional(
  v.union([
    v.null_(),
    v.pipe(v.number(), v.integer(), v.minValue(10), v.maxValue(160)),
  ])
);

// GPA schema (out of 5) - allow null or valid numbers
const GPASchema = v.optional(
  v.union([v.null_(), v.pipe(v.number(), v.minValue(0), v.maxValue(5))])
);

// Phone number schema
const PhoneNumberSchema = v.pipe(
  v.string(),
  v.regex(/^\+91-\d{10}$/, "Phone number must be in format +91-XXXXXXXXXX")
);

// Date of birth schema
const DateOfBirthSchema = v.pipe(
  v.string(),
  v.regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  v.transform((input) => new Date(input)),
  v.check((date) => !isNaN(date.getTime()), "Invalid date"),
  v.check((date) => date < new Date(), "Date of birth must be in the past")
);

// Target year schema
const TargetYearSchema = v.pipe(
  v.string(),
  v.regex(/^\d{4}$/, "Target year must be a 4-digit year"),
  v.transform((input) => parseInt(input)),
  v.check(
    (year) => year >= new Date().getFullYear(),
    "Target year must be current year or future"
  )
);

// Budget schema
const BudgetSchema = v.pipe(
  v.number(),
  v.integer(),
  v.minValue(0, "Budget must be positive")
);

// Main student profile schema
export const StudentProfileSchema = v.object({
  // Personal Information
  name: v.pipe(
    v.string(),
    v.minLength(1, "Name is required"),
    v.maxLength(100, "Name too long")
  ),
  dob: DateOfBirthSchema,
  phone_number: PhoneNumberSchema,

  // Aspiration & Goals
  aspiration: AspirationSchema,
  target_year: TargetYearSchema,
  target_country: TargetCountrySchema,
  tution_fees_budget_per_year: BudgetSchema,
  target_program_category: ProgramCategorySchema,
  target_degree_type: DegreeTypeSchema,

  // Academic Information
  school_city: v.pipe(
    v.string(),
    v.minLength(1, "School city is required"),
    v.maxLength(50, "City name too long")
  ),
  class_12th_stream: Class12StreamSchema,

  // GPA - either undergrad or intermediate based on degree type
  undergrad_gpa_out_of_5: GPASchema,
  intermediate_gpa_out_of_5: GPASchema,

  // Exam Information
  exam_appeared: v.array(
    ExamTypeSchema,
    "Invalid exam type in exam_appeared array"
  ),

  // Exam Scores
  sat_score: SATScoreSchema,
  act_score: ACTScoreSchema,
  ielts_score: IELTSScoreSchema,
  toefl_score: TOEFLScoreSchema,
  pte_score: PTEScoreSchema,
  gmat_score: GMATScoreSchema,
  gre_score: GREScoreSchema,
  duolingo_score: DuolingoScoreSchema,

  // Preferences
  preference_order: v.array(PreferenceKeySchema, "Invalid preference key"),
  language_of_instruction: LanguageSchema,

  // Financial
  seeking_scholarships: v.optional(v.boolean()),
  scholarship_availability: v.optional(v.boolean()),

  // Source
  traffic_source: TrafficSourceSchema,
});

// Note: For TypeScript users, you can create a separate .d.ts file with:
// export type StudentProfile = v.InferInput<typeof StudentProfileSchema>;

// Validation function
export const validateStudentProfile = (data) => {
  try {
    return {
      success: true,
      data: v.parse(StudentProfileSchema, data),
    };
  } catch (error) {
    return {
      success: false,
      error: error.message || "Validation failed",
    };
  }
};

// Safe validation function (doesn't throw)
export const safeValidateStudentProfile = (data) => {
  const result = v.safeParse(StudentProfileSchema, data);
  return {
    success: result.success,
    data: result.success ? result.output : null,
    error: result.success ? null : result.issues,
  };
};
