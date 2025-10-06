const express = require("express");
const router = express.Router();

// Import route modules
const collegeProgramMatchingRouter = require("./college-program-matching");

// API info endpoint
router.get("/", (req, res) => {
  res.json({
    message: "AbroadKart API",
    version: "1.0.0",
    endpoints: {
      collegeProgramMatching: "/api/college-program-matching",
      health: "/health",
    },
  });
});

// Mount route modules
router.use("/college-program-matching", collegeProgramMatchingRouter);

module.exports = router;
