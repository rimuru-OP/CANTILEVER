const express = require("express");
const router = express.Router();
const rateLimit = require("express-rate-limit");
const { body } = require("express-validator");
const validate = require("../../middleware/validate.js");

const {
    registerUser,
    loginUser,
} = require("../../controllers/authController.js");

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20,                   // max 20 requests per IP
    message: {
        message: "Too many attempts, please try again after 15 minutes",
    },
    standardHeaders: true,
    legacyHeaders: false,
});

const registerRules = [
    body("username").trim()
        .notEmpty().withMessage("Username is required")
        .isLength({ min: 3, max: 30 }).withMessage("Username must be 3-30 characters"),
    body("email").trim().toLowerCase()
        .isEmail().withMessage("Enter a valid email address"),
    body("password")
        .isString().withMessage("Password is required")
        .isLength({ min: 6, max: 72 }).withMessage("Password must be 6-72 characters"),
];

const loginRules = [
    body("email").trim().toLowerCase()
        .isEmail().withMessage("Enter a valid email address"),
    body("password").isString().notEmpty().withMessage("Password is required"),
];

router.post("/register", authLimiter, registerRules, validate, registerUser);
router.post("/login",    authLimiter, loginRules,    validate, loginUser);

module.exports = router;