const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function auth(req, res, next) {
	const authToken = req.header("Authorization");

	if (!authToken) {
		return res.status(401).send({ message: "No token provided" });
	}

	const token = authToken.split(" ")[1];

	try {
		const decode = jwt.verify(token, process.env.JWT_SECRET);
		let user = {};

		user = await User.findById(decode._id);

		if (!user) {
			return res
				.status(401)
				.send({ message: "User not found. Please sign up to continue" });
		}
		req.user = user;
		next();
	} catch (err) {
		console.log(err);
		return res.status(400).send({ message: "Invalid token. Access denied!" });
	}
}

module.exports = auth;
