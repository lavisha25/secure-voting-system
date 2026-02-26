const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
    register,
    login,
    getMe,
    linkWallet,
    registerValidation,
    loginValidation,
} = require("../controllers/authController");

// POST /api/auth/register
router.post("/register", registerValidation, validate, register);

// POST /api/auth/login
router.post("/login", loginValidation, validate, login);

// GET /api/auth/me
router.get("/me", auth, getMe);

// PUT /api/auth/wallet
router.put("/wallet", auth, linkWallet);

module.exports = router;
