const express = require("express");
const router = express.Router();

const controller = require("../controllers/Expense");
const auth = require("../middlewares/auth");

const { addExpense } = controller;

router.use(express.json({ extended: false, limit: "10mb" }));

router.post("/add-expense/:groupId", auth, addExpense);

module.exports = router;
