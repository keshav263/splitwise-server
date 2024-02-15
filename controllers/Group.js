const bcrypt = require("bcryptjs");
const User = require("../models/User"); // Replace with the actual path to your User model
const Group = require("../models/Group");
const agenda = require("../config/agenda");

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

exports.addContacts = async (req, res) => {
	try {
		const { groupId, contacts } = req.body;

		// contacts = []:{name,phoneNumber}

		// check if any of the phone numbers already have a account on Dutchkar
		// if yes, add those members into the group
		// if not, create a user for those numbers using the name and number

		let participantDetails = [];

		const group = await Group.findById(groupId);
		if (!group)
			return res
				.status(400)
				.json({ success: false, message: "Group not found" });

		for (const contact of contacts) {
			let x = contact.phoneNumber.replace(/\s|\+/g, "");

			let y = x.startsWith("91")
				? x.substring(2) // Remove the first two characters if they are '91'
				: x;
			const user = await User.findOne({
				phoneNumber: y,
			});

			if (user) {
				// If user exists, add them into the group
				if (!group.participants.includes(user._id)) {
					group.participants.push(user._id);
					user.myGroups.push(group._id);
					await user.save();
					participantDetails.push({
						name: user.name,
						userId: user.userId,
					});
				}
			} else {
				//
				// If user doesn't exist, add their data to the newUsers array
				// remove all the spaces from lefr right and center in phone number and remove +91 if it is there
				// Remove all spaces and '+' characters from the phone number
				const cleanedPhoneNumber = contact.phoneNumber.replace(/\s|\+/g, "");

				// Remove '+91' if it is present
				const p = cleanedPhoneNumber.startsWith("91")
					? cleanedPhoneNumber.substring(2) // Remove the first two characters if they are '91'
					: cleanedPhoneNumber;
				let newUser = new User({
					name: contact.name,
					phoneNumber: p,
					email: `${p}@phone.com`,
				});
				newUser.myGroups.push(group._id);
				await newUser.save();

				participantDetails.push({
					name: newUser.name,
					userId: newUser.userId,
				});

				group.participants.push(newUser._id);
			}
		}

		await group.save();

		agenda.now("add contact to activity", {
			participantDetails,
			userId: req.user.userId,
			name: req.user.name,
			groupDetails: {
				groupId,
				type: group.type,
				name: group.name,
			},
		});

		return res.status(200).json({
			success: true,
			message: "Members added successfully",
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

		if (group.participants.includes(user._id)) {
			return res
				.status(200)
				.json({ success: false, message: "User already in group" });
		}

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
