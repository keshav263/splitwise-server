const Agenda = require("agenda");
const transporter = require("./mailer");
const retry = require("async-retry");
const User = require("../models/User");

const agenda = new Agenda({
	db: {
		address: process.env.MONGO_URI,
		collection: "jobs",
	},
});

const sendEmailWithRetry = async (mailOptions) => {
	const retryOptions = {
		retries: 3, // Retry 3 times
		onRetry: (err, attempt) => {
			console.log(`Retrying email, attempt ${attempt}:`, err.message);
		},
	};

	return await retry(async (bail) => {
		try {
			await transporter.sendMail(mailOptions);
			console.log("Email sent successfully to ", mailOptions.to);
		} catch (error) {
			console.log("Error sending email", error.message);
			throw error;
		}
	}, retryOptions);
};

agenda.define("send delete link to user", async (job, done) => {
	const { _id } = job.attrs.data;
	try {
		const user = await User.findById(_id);

		if (!user) {
			console.log("Invoice not found");
			return done();
		}

		const token = await user.generateAuthToken();

		// add cc and bcc
		const mailOptions = {
			from: "dutchkar@gmail.com",
			to: user.email,
			subject: `Delete Account Request #${user.userId} | Dutchkar`,
			html: `<p>
				Hi ${user.name},
                <br>
                <br>
                You have requested to delete your account from Dutchkar.
                <br>
                <br>
                Please click the link below to delete your account.
                <br>
                <br>
                <a href="${process.env.CLIENT_URI}/accounts/delete-account/${user.userId}/${token}">Delete Account</a>
                <br>
			</p>`,
		};

		await sendEmailWithRetry(mailOptions);

		done();
	} catch (err) {
		console.log(err);
		done();
	}
});

module.exports = agenda;
