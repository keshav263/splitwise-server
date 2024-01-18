const bcrypt = require("bcryptjs");
const User = require("../models/User"); // Replace with the actual path to your User model
const Group = require("../models/Group");

exports.createGroup = async (req, res) => {
	const { name, type } = req.body;
	console.log({ name, type });

	try {
		const { _id } = req.user;
		// Validate name presence
		if (!name.length) {
			return res.status(400).send({
				success: false,
				message: "Name is required",
			});
		}

		// Create a new user instance with the hashed password
		const group = new Group({
			name,
			type,
			participants: [_id],
		});

		// Save the user to the database
		await group.save();
		const user = await User.findById(_id);

		user.myGroups.push(group._id);
		await user.save();

		return res.status(201).json({
			success: true,
			message: "Group created successfully",
			group,
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({ success: false, error: error.message });
	}
};

exports.getGroup = async (req, res) => {
	try {
		const { groupId } = req.params;
		const group = await Group.findById(groupId).populate({
			path: "participants",
			model: "User",
			select: "userId name username email",
		});
		return res.status(200).json({
			success: true,
			message: "Group retrieved successfully",
			group,
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({ success: false, error: error.message });
	}
};
