const mongoose = require("mongoose");
const { Schema } = mongoose;
const jwt = require("jsonwebtoken");
const { nanoid } = require("nanoid");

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
	},
	{
		timestamps: true,
	}
);

groupSchema.index({ groupId: "text" });
groupSchema.index({ email: "text" });

const Group = mongoose.model("Group", groupSchema);

module.exports = Group;
