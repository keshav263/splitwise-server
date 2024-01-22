const express = require("express");
const router = express.Router();

const { findUser, editName } = require("../controllers/User");
const auth = require("../middlewares/auth");

router.use(express.json({ extended: false, limit: "10mb" }));

router.post("/findUser", findUser);
router.post("/editName", auth, editName);

module.exports = router;
