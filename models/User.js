const mongoose = require("mongoose");
const { Schema } = mongoose;
const jwt = require("jsonwebtoken");
const { nanoid } = require("nanoid");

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
			default: "https://source.unsplash.com/random/1",
		},
		name: {
			type: String,
			trim: true,
			lowercase: true,
			default: "",
			required: [true, "Name is required."],
		},
		username: {
			type: String,
			trim: true,
			lowercase: true,
			default: "",
			required: [true, "Username is required."],
		},
		email: {
			type: String,
			trim: true,
			lowercase: true,
			default: "",
			required: [true, "Email is required."],
		},
		password: {
			type: String,
			required: [true, "Password is required."],
			trim: true,
		},
		myGroups: [
			{
				type: Schema.Types.ObjectId,
				ref: "Group",
			},
		],
	},
	{
		timestamps: true,
	}
);

userSchema.methods.generateAuthToken = function () {
	const token = jwt.sign({ _id: this._id }, process.env.JWT_SECRET);
	return token;
};

userSchema.index({ username: "text" });
userSchema.index({ email: "text" });

const User = mongoose.model("User", userSchema);

module.exports = User;
