const mongoose = require("mongoose");
const { Schema } = mongoose;
const jwt = require("jsonwebtoken");
const { nanoid } = require("nanoid");

const expenseSchema = new Schema(
	{
		expenseId: {
			type: String,
			default: function () {
				return nanoid(10).toUpperCase();
			},
			unique: true,
		},
		description: {
			type: String,
			default: "",
			trim: true,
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
	{
		timestamps: true,
	}
);

const groupSchema = new Schema(
	{
		groupId: {
			type: String,
			default: function () {
				return nanoid(8).toUpperCase();
			},
			unique: true,
		},
		type: {
			type: String,
			enum: ["trip", "home", "couple", "other"],
		},
		displayPicture: {
			type: String,
			default: "https://source.unsplash.com/random/1",
		},
		name: {
			type: String,
			default: "",
		},
		participants: [
			{
				type: Schema.Types.ObjectId,
				ref: "User",
			},
		],
		expenses: [expenseSchema],
	},
	{
		timestamps: true,
	}
);

groupSchema.index({ groupId: "text" });
groupSchema.index({ email: "text" });

const Group = mongoose.model("Group", groupSchema);

module.exports = Group;
