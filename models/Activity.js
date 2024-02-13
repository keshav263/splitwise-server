const mongoose = require("mongoose");
const { Schema } = mongoose;

const activitySchema = new Schema(
	{
		userId: {
			type: String,
			required: true,
		},
		type: {
			type: String,
			enum: ["group", "non-group"],
			required: true,
		},
		action: {
			type: String,
			enum: ["added", "updated", "deleted"],
			required: true,
		},
		entity: {
			type: String,
			enum: ["user", "expense", "payment-record", ""],
			required: true,
		},
		expenseDetails: {
			expenseId: {
				type: String,
				default: "",
			},
			description: {
				type: String,
				default: "",
			},
			amount: {
				type: Number,
				default: 0,
			},
			paidBy: [
				{
					name: {
						type: String,
						default: "",
					},
					email: {
						type: String,
						default: "",
					},
					userId: {
						type: String,
						default: "",
					},
					amount: {
						type: Number,
						default: 0,
					},
				},
			],
			split: {
				type: {
					type: String,
					enum: ["equally", "unequally"],
				},
				participants: [
					{
						name: {
							type: String,
							default: "",
						},
						email: {
							type: String,
							default: "",
						},
						userId: {
							type: String,
							default: "",
						},
						amount: {
							type: Number,
							default: 0,
						},
					},
				],
			},
			settlement: {
				payer: {
					name: {
						type: String,
						default: "",
					},
					email: {
						type: String,
						default: "",
					},
					userId: {
						type: String,
						default: "",
					},
				},
				payee: {
					name: {
						type: String,
						default: "",
					},
					email: {
						type: String,
						default: "",
					},
					userId: {
						type: String,
						default: "",
					},
				},
				amount: {
					type: Number,
					default: 0,
				},
			},
		},
		groupDetails: {
			groupId: {
				type: String,
				default: "",
			},
			type: {
				type: String,
				enum: ["trip", "home", "couple", "other"],
			},
			name: {
				type: String,
				default: "",
			},
			participants: [
				{
					name: {
						type: String,
						default: "",
					},
					email: {
						type: String,
						default: "",
					},
					userId: {
						type: String,
						default: "",
					},
				},
			],
		},
		by: {
			name: {
				type: String,
				default: "",
			},
			userId: {
				type: String,
				default: "",
			},
		},
	},
	{
		timestamps: true,
	}
);

const Activity = mongoose.model("Activity", activitySchema);

module.exports = Activity;
