const bcrypt = require("bcryptjs");
const User = require("../models/User"); // Replace with the actual path to your User model
const agenda = require("../config/agenda");

exports.editPassword = async (req, res) => {
	try {
		const { password } = req.body;
		const hashedPassword = await bcrypt.hash(password, 10);
		const user = await User.findById(req.user._id);
		user.password = hashedPassword;
		await user.save();
		return res.status(201).json({
			success: true,
			message: "Password changed successfully",
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({ success: false, message: error.message });
	}
};

exports.changePassword = async (req, res) => {
	try {
		const { email } = req.body;
		if (!email) {
			return res.status(400).json({
				success: false,
				message: "Email is required",
			});
		}
		console.log({ email });
		const user = await User.findOne({ email });

		if (!user) {
			return res.status(400).json({
				success: false,
				message: "User not found",
			});
		}

		agenda.now("send email to change password", { email });

		return res.status(201).json({
			success: true,
			message: "Sent email on the registered email",
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({ success: false, message: error.message });
	}
};

exports.autoLogin = async (req, res) => {
	const { _id } = req.user;
	try {
		const user = await User.findById(_id).populate({
			path: "myGroups",
			model: "Group",
			populate: {
				path: "participants",
				model: "User",
				select: "userId name email phoneNumber displayPicture",
			},
		});

		return res.status(201).json({
			success: true,
			message: "Logged in successfully",
			user,
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({ success: false, message: error.message });
	}
};

exports.signup = async (req, res) => {
	const { name, email, password, phoneNumber } = req.body;
	console.log({ name, email, password });
	try {
		// Validate password length
		if (password.length < 8) {
			return res.status(400).send({
				success: false,
				message: "Password must be at least 8 characters",
			});
		}

		// Validate name presence
		if (!name.length) {
			return res.status(400).send({
				success: false,
				message: "Name is required",
			});
		}

		// Check if email already exists
		const existingEmail = await User.findOne({ email });
		if (existingEmail) {
			return res.status(400).send({
				success: false,
				message: "Email is already registered",
			});
		}

		const existingPhoneNumber = await User.findOne({ phoneNumber });
		if (existingPhoneNumber) {
			// check if this account is still up for grabs
			// meaning password field is still empty
			if (existingPhoneNumber.password) {
				return res.status(400).send({
					success: false,
					message: "Phone number is already registered",
				});
			}

			// else claim this account as its own
			const hashedPassword = await bcrypt.hash(password, 10);
			existingPhoneNumber.password = hashedPassword;
			existingPhoneNumber.email = email;
			await existingPhoneNumber.save();

			const token = await existingPhoneNumber.generateAuthToken();

			return res.status(201).json({
				success: true,
				message: "User created successfully",
				user: existingPhoneNumber,
				token,
			});
		}

		// Hash the password (with automatic salt)
		const hashedPassword = await bcrypt.hash(password, 10);
		// Create a new user instance with the hashed password
		const newUser = new User({
			name,
			phoneNumber,
			email,
			password: hashedPassword,
		});

		// Save the user to the database
		await newUser.save();

		const token = await newUser.generateAuthToken();

		return res.status(201).json({
			success: true,
			message: "User created successfully",
			user: newUser,
			token,
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({ success: false, message: error.message });
	}
};

exports.signin = async (req, res) => {
	const { email, password } = req.body;

	try {
		// Check if the email exists
		const existingUser = await User.findOne({ email });
		if (!existingUser) {
			return res.status(401).json({
				success: false,
				message: "Invalid email or password",
			});
		}

		// Meaning this account is still up for grabs, any user who
		// enters the phone number assicated with this account will claim it
		if (existingUser.password === "") {
			return res.status(401).json({
				success: false,
				message: "Invalid email or password",
			});
		}

		// Verify the password
		const isPasswordValid = await bcrypt.compare(
			password,
			existingUser.password
		);
		if (!isPasswordValid) {
			return res.status(401).json({
				success: false,
				message: "Invalid email or password",
			});
		}

		// If email and password are valid, create a JWT token
		const token = existingUser.generateAuthToken();

		return res.status(200).json({
			success: true,
			token,
			user: existingUser,
			message: "Sign-in successful",
		});
	} catch (error) {
		console.error(error);
		return res.status(500).json({ success: false, message: error.message });
	}
};
