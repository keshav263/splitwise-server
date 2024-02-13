const mongoose = require("mongoose");
const { Schema } = mongoose;
const jwt = require("jsonwebtoken");
const { nanoid } = require("nanoid");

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
			enum: ["added", "updated", "deleted", "recorded"],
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
		participantDetails: [
			{
				name: {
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
	{
		timestamps: true,
	}
);

const userSchema = new Schema(
	{
		userId: {
			type: String,
			default: function () {
				return nanoid(8).toUpperCase();
			},
			unique: true,
		},
		displayPicture: {
			type: String,
			default: "",
		},
		name: {
			type: String,
			trim: true,
			lowercase: true,
			default: "",
			required: [true, "Name is required."],
		},
		phoneNumber: {
			type: String,
			default: "",
			required: [true, "Phone Number is required."],
			unique: true,
		},
		email: {
			type: String,
			trim: true,
			lowercase: true,
			unique: true,
			default: "",
			required: [true, "Email is required."],
		},
		password: {
			type: String,
			trim: true,
		},
		myGroups: [
			{
				type: Schema.Types.ObjectId,
				ref: "Group",
			},
		],
		myActivities: [activitySchema],
	},
	{
		timestamps: true,
	}
);

userSchema.methods.generateAuthToken = function () {
	const token = jwt.sign({ _id: this._id }, process.env.JWT_SECRET);
	return token;
};

userSchema.index({ userId: 1 });
userSchema.index({ email: "text", username: "text" });
userSchema.index({ phoneNumber: 1 });

const User = mongoose.model("User", userSchema);

module.exports = User;
