const nodemailer = require("nodemailer");

let transporter = nodemailer.createTransport({
	// host: "smtpout.secureserver.net",
	// secure: true,
	// secureConnection: false, // TLS requires secureConnection to be false
	// tls: {
	// 	ciphers: "SSLv3",
	// },
	// requireTLS: true,
	// debug: true,
	service: "gmail",
	auth: {
		user: "dutchkar@gmail.com",
		pass: "vumz vyre wmka vzej",
	},
});

module.exports = transporter;
