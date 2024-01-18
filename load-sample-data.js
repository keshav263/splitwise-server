const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const { faker } = require("@faker-js/faker");
const User = require("./models/User");

async function connectToDatabase() {
	try {
		await mongoose.connect(
			"mongodb+srv://split:split123@splitwise.du66v.mongodb.net/test?retryWrites=true",
			{
				useNewUrlParser: true,
				useUnifiedTopology: true,
			}
		);
		console.log("Connected to the database");
	} catch (error) {
		console.error("Error connecting to the database:", error);
	}
}

async function seedUsers() {
	const sampleUsers = [];

	for (let i = 1; i <= 20; i++) {
		const user = {
			name: faker.person.firstName() + " " + faker.person.lastName(),
			username: faker.internet.userName(),
			email: faker.internet.email(),
			password: await bcrypt.hash(faker.internet.password(), 10),
		};

		sampleUsers.push(user);
	}

	try {
		await User.insertMany(sampleUsers);
		console.log("Sample users inserted successfully");
	} catch (error) {
		console.error("Error inserting sample users:", error);
	}
}

async function disconnectFromDatabase() {
	try {
		await mongoose.disconnect();
		console.log("Disconnected from the database");
	} catch (error) {
		console.error("Error disconnecting from the database:", error);
	}
}

async function seedSampleData() {
	await connectToDatabase();
	await seedUsers();
	await disconnectFromDatabase();
}

seedSampleData();
