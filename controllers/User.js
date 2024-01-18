const User = require("../models/User"); // Replace with the actual path to your User model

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
			error: "Internal Server Error",
		});
	}
};
