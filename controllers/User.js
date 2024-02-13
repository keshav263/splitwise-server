const agenda = require("../config/agenda");
const User = require("../models/User"); // Replace with the actual path to your User model

exports.deleteAccount = async (req, res) => {
	const { _id } = req.user;
	try {
		const user = await User.findByIdAndDelete(_id);

		return res.status(200).json({
			success: true,
			message: "Deleted user account",
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({
			success: false,
			message: "Internal Server Error",
		});
	}
};

exports.deleteAccountRequest = async (req, res) => {
	const { email } = req.body;
	try {
		// Validate username presence
		if (!email) {
			return res.status(400).json({
				success: false,
				message: "Email is required",
			});
		}

		const user = await User.findOne({ email: email });
		if (!user) {
			return res.status(400).json({
				success: false,
				message: "User not found",
			});
		}

		agenda.now("send delete link to user", { _id: user._id });

		return res.status(200).json({
			success: true,
			message: "Sent message on email",
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({
			success: false,
			message: "Internal Server Error",
		});
	}
};

exports.findUser = async (req, res) => {
	const { username } = req.body;
	console.log(username);
	try {
		// Validate username presence
		if (!username || username.trim().length === 0) {
			return res.status(400).json({
				success: false,
				message: "Username is required",
			});
		}

		const users = await User.find({
			username: { $regex: new RegExp(username, "i") },
		}).select("username name");
		console.log({ users });
		return res.status(200).json({
			success: true,
			message: "Found users",
			users,
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({
			success: false,
			message: "Internal Server Error",
		});
	}
};

exports.editName = async (req, res) => {
	try {
		const { name } = req.body;
		const { _id } = req.user;

		if (!name) {
			return res.status(400).json({
				success: false,
				message: "Name is required",
			});
		}

		const user = await User.findById(_id);

		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		user.name = name;

		await user.save();

		return res.status(201).json({
			success: true,
			message: "Details updated successfully",
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({
			success: false,
			message: "Internal Server Error",
		});
	}
};

exports.editDisplayPicture = async (req, res) => {
	try {
		const { displayPicture } = req.body;
		const { _id } = req.user;

		if (!displayPicture) {
			return res.status(400).json({
				success: false,
				message: "Display Picture is required",
			});
		}

		const user = await User.findById(_id);

		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		user.displayPicture = displayPicture;

		await user.save();

		return res.status(201).json({
			success: true,
			message: "Details updated successfully",
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({
			success: false,
			message: "Internal Server Error",
		});
	}
};

exports.getMyActivities = async (req, res) => {
	const { _id } = req.user;
	try {
		const user = await User.findById(_id).select("myActivities");
		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}
		return res.status(200).json({
			success: true,
			message: "Found activities",
			myActivities: user.myActivities,
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({
			success: false,
			message: "Internal Server Error",
		});
	}
};
