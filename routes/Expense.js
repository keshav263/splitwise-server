const express = require("express");
const router = express.Router();

const controller = require("../controllers/Expense");
const auth = require("../middlewares/auth");

const { addExpense, editExpense, deleteExpense } = controller;

router.use(express.json({ extended: false, limit: "10mb" }));

router.post("/add-expense/:groupId", auth, addExpense);
router.post("/edit-expense/:groupId", auth, editExpense);
router.post("/delete-expense/:groupId", auth, deleteExpense);

module.exports = router;
