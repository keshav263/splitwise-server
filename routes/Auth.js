const express = require("express");
const router = express.Router();

const controller = require("../controllers/Auth");

const { signin, signup } = controller;

router.use(express.json({ extended: false, limit: "10mb" }));

// router.post("/autoLogin", auth, autoLogin);
router.post("/signup", signup);
// router.post("/verifySignup", verifySignup);
// router.post("/verifySignin", verifySignin);
router.post("/signin", signin);
module.exports = router;
