const agenda = require("../config/agenda");
const Group = require("../models/Group");

function capitalizeAllWords(str) {
	return str
		.split(" ")
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(" ");
}

exports.addExpense = async (req, res) => {
	try {
		const { expense } = req.body;
		const { groupId } = req.params;

		const group = await Group.findById(groupId);

		group.expenses.push({
			...expense,
			addedBy: {
				name: req.user.name,
				userId: req.user.userId,
			},
		});
		await group.save();

		agenda.now("add expense to activity", {
			expenseDetails: expense,
			userId: req.user.userId,
			name: req.user.name,
			groupDetails: {
				groupId,
				type: group.type,
				name: group.name,
			},
		});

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

		let oldExpense = group.expenses[index];
		let newExpense = {
			...expense,
			addedBy: { ...group.expenses[index].addedBy },
			updatedBy: [
				...group.expenses[index].updatedBy,
				{
					name: req.user.name,
					userId: req.user.userId,
				},
			],
		};

		let comments = `${capitalizeAllWords(
			req.user.name
		)} updated this transaction:`;

		// if a settlement
		if (oldExpense.settlement.amount > 0) {
			if (oldExpense.settlement.amount !== newExpense.settlement.amount) {
				comments +=
					"\n" +
					`- Cost changed from ₹${oldExpense.settlement.amount} to ₹${newExpense.settlement.amount}`;
			}
		} else {
			// if not a settlement
			if (oldExpense.description !== newExpense.description) {
				comments +=
					"\n" +
					`- Description changed from ${oldExpense.description} to ${newExpense.description}`;
			}

			if (oldExpense.amount !== newExpense.amount) {
				comments +=
					"\n" +
					`- Cost changed from ₹${oldExpense.amount} to ₹${newExpense.amount}`;
			}

			const oldPayers = oldExpense.paidBy.filter((payer) => payer.amount > 0);
			const newPayers = newExpense.paidBy.filter((payer) => payer.amount > 0);

			if (JSON.stringify(oldPayers) !== JSON.stringify(newPayers)) {
				comments +=
					"\n" +
					`- Payers changed from ${oldPayers
						.map((p) => `${capitalizeAllWords(p.name)}(₹${p.amount})`)
						.join(",")} to ${newPayers
						.map((p) => `${capitalizeAllWords(p.name)}(₹${p.amount})`)
						.join(",")}`;
			}

			oldExpense.split.participants.map((oldParticipant, index) => {
				const newParticipant = newExpense.split.participants[index];
				if (oldParticipant.amount !== newParticipant.amount) {
					// Check if the amount became zero, rose from zero, or changed to a non-zero amount
					const oldAmount = parseFloat(oldParticipant.amount);
					const newAmount = parseFloat(newParticipant.amount);

					if (oldAmount === 0 && newAmount > 0) {
						comments +=
							"\n" +
							`- ${capitalizeAllWords(
								newParticipant.name
							)} was added to the transaction`;
					} else if (oldAmount > 0 && newAmount === 0) {
						comments +=
							"\n" +
							`- ${capitalizeAllWords(
								newParticipant.name
							)} was removed from the transaction`;
					} else {
						comments +=
							"\n" +
							`- ${capitalizeAllWords(
								newParticipant.name
							)}'s share changed from ₹${oldParticipant.amount} to ${
								newParticipant.amount
							}`;
					}
				}
			});
		}

		group.expenses[index] = {
			...newExpense,
			comments: [
				...group.expenses[index].comments,
				{
					by: { name: "Dutchkar" },
					comment: comments,
				},
			],
		};

		await group.save();

		agenda.now("edit expense to activity", {
			expenseDetails: expense,
			userId: req.user.userId,
			name: req.user.name,
			groupDetails: {
				groupId,
				type: group.type,
				name: group.name,
			},
		});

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

		let deletedExpense = null;
		const expenses = group.expenses.filter((e) => {
			if (e.expenseId !== expenseId) {
				return true;
			}
			deletedExpense = e;
			return false;
		});

		group.expenses = expenses;

		await group.save();

		agenda.now("delete expense to activity", {
			expenseDetails: deletedExpense,
			userId: req.user.userId,
			name: req.user.name,
			groupDetails: {
				groupId,
				type: group.type,
				name: group.name,
			},
		});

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
