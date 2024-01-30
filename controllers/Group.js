const bcrypt = require("bcryptjs");
const User = require("../models/User"); // Replace with the actual path to your User model
const Group = require("../models/Group");

exports.editName = async (req, res) => {
	try {
		const { groupId, name, type } = req.body;

		const group = await Group.findById(groupId);
		if (!group) {
			return res
				.status(400)
				.json({ success: false, message: "Group not found" });
		}

		group.name = name;
		group.type = type;
		await group.save();

		return res.status(200).json({
			success: true,
			message: "Group details edited successfully",
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({ success: false, message: error.message });
	}
};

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
			expenses: [],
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
		return res.status(500).json({ success: false, message: error.message });
	}
};

exports.getGroup = async (req, res) => {
	try {
		const { groupId } = req.params;
		if (!groupId) {
			return res
				.status(400)
				.json({ success: false, message: "Group not found" });
		}
		const group = await Group.findById(groupId).populate({
			path: "participants",
			model: "User",
			select: "userId name username email displayPicture",
		});
		return res.status(200).json({
			success: true,
			message: "Group retrieved successfully",
			group,
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({ success: false, message: error.message });
	}
};

exports.deleteGroup = async (req, res) => {
	try {
		const { _id } = req.user;
		const { groupId } = req.body;

		const group = await Group.findById(groupId);

		if (!group) {
			return res.status(400).json({
				success: false,
				message: "Group not found",
			});
		}

		// Get the participants and remove the group from their mygroups array
		const participants = group.participants;

		for (const participantId of participants) {
			await User.findByIdAndUpdate(
				participantId,
				{ $pull: { mygroups: groupId } },
				{ new: true }
			);
		}

		// Remove the group from the database
		await Group.findByIdAndDelete(groupId);

		return res.status(200).json({
			success: true,
			message: "Group deleted successfully",
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({
			success: false,
			message: error.message,
		});
	}
};

exports.leaveGroup = async (req, res) => {
	try {
		const { _id } = req.user;
		const { groupId } = req.body;

		const group = await Group.findById(groupId);
		if (!group)
			return res
				.status(400)
				.json({ success: false, message: "Group not found" });

		let newParticipants = group.participants.filter(
			(participant) => participant.toString() !== _id.toString()
		);
		group.participants = newParticipants;
		await group.save();
		const user = await User.findById(_id);
		user.myGroups = user.myGroups.filter(
			(group) => group.toString() !== groupId
		);
		await user.save();
		return res.status(200).json({
			success: true,
			message: "Group left successfully",
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({ success: false, message: error.message });
	}
};

exports.getGroupDetails = async (req, res) => {
	try {
		const { groupId } = req.params;
		const group = await Group.findById(groupId).populate({
			path: "participants",
			model: "User",
			select: "name",
		});
		return res.status(200).json({
			success: true,
			message: "Group retrieved successfully",
			group,
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({ success: false, message: error.message });
	}
};

exports.addMember = async (req, res) => {
	try {
		const { groupId, userId } = req.body;

		const user = await User.findById(userId);
		if (!user) {
			return res
				.status(400)
				.json({ success: false, message: "User not found" });
		}

		const group = await Group.findById(groupId);
		if (!group)
			return res
				.status(400)
				.json({ success: false, message: "Group not found" });

		group.participants.push(user._id);
		await group.save();

		user.myGroups.push(group._id);
		await user.save();
		return res.status(200).json({
			success: true,
			message: "Group added successfully",
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({ success: false, message: error.message });
	}
};
