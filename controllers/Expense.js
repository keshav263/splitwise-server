const Group = require("../models/Group");

exports.addExpense = async (req, res) => {
	try {
		const { expense } = req.body;
		const { groupId } = req.params;

		const group = await Group.findById(groupId);
		group.expenses.push(expense);
		await group.save();
		return res.status(201).json({
			success: true,
			message: "Expense added successfully",
			expenses: group.expenses,
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({ success: false, error: error.message });
	}
};

exports.editExpense = async (req, res) => {
	try {
		const { expense, expenseId } = req.body;
		const { groupId } = req.params;

		const group = await Group.findById(groupId);

		console.log({ expense, expenseId });
		const index = group.expenses.findIndex((e) => e.expenseId === expenseId);

		if (index === -1) {
			return res.status(404).json({
				success: false,
				message: "Expense not found",
			});
		}

		group.expenses[index] = expense;

		await group.save();
		return res.status(201).json({
			success: true,
			message: "Expense edited successfully",
			expenses: group.expenses,
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({ success: false, message: error.message });
	}
};

exports.deleteExpense = async (req, res) => {
	try {
		const { expenseId } = req.body;
		const { groupId } = req.params;

		const group = await Group.findById(groupId);

		const expenses = group.expenses.filter((e) => e.expenseId !== expenseId);

		group.expenses = expenses;

		await group.save();
		return res.status(201).json({
			success: true,
			message: "Expense deleted successfully",
			expenses: group.expenses,
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({ success: false, message: error.message });
	}
};
