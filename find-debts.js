const mongoose = require("mongoose");
const Group = require("./models/Group");
const User = require("./models/User");

async function connectToDatabase() {
	try {
		await mongoose.connect(
			"mongodb+srv://split:split123@splitwise.du66v.mongodb.net/test?retryWrites=true",
			{
				useNewUrlParser: true,
				useUnifiedTopology: true,
			}
		);
		console.log("Connected to the database");
	} catch (error) {
		console.error("Error connecting to the database:", error);
	}
}

async function calculateOwings(groupId) {
	try {
		const group = await Group.findOne({ groupId }).populate({
			path: "participants",
			model: "User",
		});

		if (!group) {
			console.log("Group not found");
			return;
		}

		const participantsMap = new Map();

		// Initialize participants' balances
		group.participants.forEach((participant) => {
			participantsMap.set(participant.userId.toString(), {
				name: participant.name,
				email: participant.email,
				userId: participant.userId,
				balance: 0,
			});
		});

		// Calculate balances based on expenses
		group.expenses.forEach((expense) => {
			expense.paidBy.forEach((payer) => {
				participantsMap.get(payer.userId).balance += payer.amount;
			});

			if (expense.split.type === "equally") {
				const amountPerParticipant =
					expense.amount / expense.split.participants.length;

				expense.split.participants.forEach((participant) => {
					participantsMap.get(participant.userId).balance -=
						amountPerParticipant;
				});
			} else if (expense.split.type === "unequally") {
				expense.split.participants.forEach((participant) => {
					participantsMap.get(participant.userId).balance -= participant.amount;
				});
			}
		});

		console.log("Balances after expenses:", [...participantsMap]);

		group.expenses.forEach((expense) => {
			if (expense.settlement.amount > 0) {
				participantsMap.get(expense.settlement.payer.userId).balance +=
					expense.settlement.amount;
				participantsMap.get(expense.settlement.payee.userId).balance -=
					expense.settlement.amount;
			}
		});

		// Identify debtors and creditors
		const transactions = [];

		participantsMap.forEach((creditor, creditorId) => {
			if (creditor.balance > 0) {
				participantsMap.forEach((debtor, debtorId) => {
					if (debtor.balance < 0) {
						const amountToPay = Math.min(
							Math.abs(debtor.balance),
							creditor.balance
						);
						if (amountToPay > 0) {
							transactions.push({
								debtor: debtor,
								creditor: creditor,
								amount: amountToPay,
							});

							creditor.balance -= amountToPay;
							debtor.balance += amountToPay;
						}
					}
				});
			}
		});

		console.log(transactions);

		// const debtText = transactions.map((transaction, index) => {
		// 	return (
		// 		<Text key={index} style={{ color: "#fff", marginVertical: 4 }}>
		// 			<Text style={{ textTransform: "capitalize" }}>
		// 				{" "}
		// 				{transaction.debtor.name === name ? "you" : transaction.debtor.name}
		// 			</Text>{" "}
		// 			owes ₹{transaction.amount} to{" "}
		// 			<Text style={{ textTransform: "capitalize" }}>
		// 				{transaction.creditor.name}
		// 			</Text>
		// 		</Text>
		// 	);
		// });

		// return debtText;
	} catch (error) {
		console.error("Error:", error.message);
	}
}

async function disconnectFromDatabase() {
	try {
		await mongoose.disconnect();
		console.log("Disconnected from the database");
	} catch (error) {
		console.error("Error disconnecting from the database:", error);
	}
}

async function seedSampleData() {
	await connectToDatabase();
	await calculateOwings("Y1AFDN7J");
	await disconnectFromDatabase();
}

seedSampleData();

// Example usage with a groupId
