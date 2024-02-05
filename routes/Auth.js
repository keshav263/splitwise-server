const express = require("express");
const router = express.Router();

const controller = require("../controllers/Auth");
const auth = require("../middlewares/auth");

const { signin, signup, autoLogin, changePassword, editPassword } = controller;

router.use(express.json({ extended: false, limit: "10mb" }));

router.get("/autoLogin", auth, autoLogin);
router.post("/signup", signup);
router.post("/change-password", changePassword);
router.post("/edit-password", auth, editPassword);

// router.post("/verifySignup", verifySignup);
// router.post("/verifySignin", verifySignin);
router.post("/signin", signin);
module.exports = router;
