const express = require("express");
const router = express.Router();

const controller = require("../controllers/Group");
const auth = require("../middlewares/auth");

const { createGroup } = controller;

router.use(express.json({ extended: false, limit: "10mb" }));

router.post("/create-group", auth, createGroup);

module.exports = router;
