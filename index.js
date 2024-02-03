require("dotenv").config();

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");
const xss = require("xss-clean");
const hpp = require("hpp");
const chalk = require("chalk");
const app = express();
const http = require("http").Server(app);
const db = require("./config/db");
const Auth = require("./routes/Auth");
const Group = require("./routes/Group");
const User = require("./routes/User");
const Expense = require("./routes/Expense");
const transporter = require("./config/mailer");
const agenda = require("./config/agenda");

db();

app.use(morgan("dev"));
app.use(cors());
app.use(mongoSanitize());
app.use(helmet());
app.use(hpp());
app.use(xss());

app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use("/auth", Auth);
app.use("/group", Group);
app.use("/user", User);
app.use("/expense", Expense);

// app.use((req, res, next) => {
// 	res.header("Access-Control-Allow-Origin", "*");
// 	res.header(
// 		"Access-Control-Allow-Headers",
// 		"Origin, X-Requested-With, Content-Type, Accept"
// 	);
// 	next();
// });

const PORT = process.env.PORT || 5001;

app.get("/", (req, res) => {
	res.json({
		message: "Hello there! Welcome to The Rental Studio Production Environment",
	});
});

http.listen(PORT, () => {
	console.log(chalk.blueBright(`Listening on port ${PORT}`));
});

agenda.on("ready", async (err) => {
	if (err) {
		console.log(chalk.redBright(err.message));
		throw err;
	}
	await agenda.start();
	console.log(chalk.cyanBright("Agenda Started"));
});

transporter.verify((error, success) => {
	if (error) {
		console.log(chalk.redBright(error));
	} else {
		console.log(chalk.greenBright("Server is ready to send emails!"));
	}
});
