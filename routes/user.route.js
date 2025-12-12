const express = require("express");
const router = express.Router();
const authController = require("../controllers/user.controller");
const { protect } = require("../middlewares/authMiddleware");

router.post("/register", authController.register);

router.post("/login", authController.login);

router.get("/verify-email/:token", authController.verifyEmail);

router.post("/verify-sms", authController.verifySmsCode);

router.post("/resend-sms", authController.resendSmsCode);

router.post("/forgot-password", authController.forgotPassword);

router.post("/reset-password/:token", authController.resetPassword);

router.post("/reset-password-sms", authController.resetPasswordWithSms);

router.get("/profile", protect, authController.getProfile);

router.put("/profile", protect, authController.updateProfile);

router.put("/update-password", protect, authController.updatePassword);

module.exports = router;
