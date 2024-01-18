const express = require("express");
const router = express.Router();

const { findUser } = require("../controllers/User");

router.use(express.json({ extended: false, limit: "10mb" }));

router.post("/findUser", findUser);

module.exports = router;
