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
