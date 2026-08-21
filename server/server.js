const cors = require("cors");
const dotenv = require("dotenv");
const express = require("express");
const mongoose = require("mongoose");
const crypto = require("node:crypto");
const dns = require("node:dns");
const { promisify } = require("node:util");
const path = require("node:path");

dns.setServers(["1.1.1.1", "8.8.8.8"]);
dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const port = Number(process.env.PORT) || 5000;
const hashPassword = promisify(crypto.scrypt);

const studentSchema = new mongoose.Schema(
	{
		name: { type: String, required: true, trim: true },
		email: { type: String, required: true, unique: true, lowercase: true, trim: true },
		phone: { type: String, required: true, trim: true },
		dob: { type: String, required: true },
		gender: { type: String, required: true, enum: ["Male", "Female", "Other"] },
		department: { type: String, required: true, trim: true },
		year: { type: String, required: true, trim: true },
		rollNumber: { type: String, required: true, unique: true, trim: true },
		address: { type: String, required: true, trim: true },
		passwordHash: { type: String, required: true },
	},
	{ timestamps: true }
);

const Student = mongoose.model("Student", studentSchema);

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (req, res) => {
	res.json({ status: "ok" });
});

app.post("/api/students/register", async (req, res) => {
	const requiredFields = [
		"name",
		"email",
		"phone",
		"dob",
		"gender",
		"department",
		"year",
		"rollNumber",
		"address",
		"password",
		"confirmPassword",
	];
	const missingFields = requiredFields.filter(
		(field) => typeof req.body[field] !== "string" || !req.body[field].trim()
	);

	if (missingFields.length > 0) {
		return res.status(400).json({
			message: "All registration fields are required.",
			missingFields,
		});
	}

	if (req.body.password !== req.body.confirmPassword) {
		return res.status(400).json({ message: "Passwords do not match." });
	}

	if (!/^\d{10}$/.test(req.body.phone)) {
		return res.status(400).json({ message: "Phone number must contain 10 digits." });
	}

	if (req.body.password.length < 6) {
		return res.status(400).json({ message: "Password must be at least 6 characters." });
	}

	if (mongoose.connection.readyState !== 1) {
		return res.status(503).json({ message: "Database is not connected." });
	}

	try {
		const salt = crypto.randomBytes(16).toString("hex");
		const derivedKey = await hashPassword(req.body.password, salt, 64);

		await Student.create({
			name: req.body.name,
			email: req.body.email.toLowerCase(),
			phone: req.body.phone,
			dob: req.body.dob,
			gender: req.body.gender,
			department: req.body.department,
			year: req.body.year,
			rollNumber: req.body.rollNumber,
			address: req.body.address,
			passwordHash: `${salt}:${derivedKey.toString("hex")}`,
		});

		return res.status(201).json({ message: "Student registered successfully." });
	} catch (error) {
		if (error.code === 11000) {
			const duplicateField = Object.keys(error.keyPattern)[0];
			return res.status(409).json({
				message: `${duplicateField} is already registered.`,
			});
		}

		console.error("Registration error:", error);
		return res.status(500).json({ message: "Unable to register student." });
	}
});

app.get("/api/students", async (req, res) => {
	try {
		const students = await Student.find().select("-passwordHash").sort({ createdAt: -1 });
		return res.json(students);
	} catch (error) {
		console.error("Student retrieval error:", error);
		return res.status(500).json({ message: "Unable to retrieve students." });
	}
});

app.use((error, req, res, next) => {
	if (error instanceof SyntaxError && error.status === 400 && error.body) {
		return res.status(400).json({ message: "Request body must contain valid JSON." });
	}

	next(error);
});

async function startServer() {
	if (!process.env.MONGO_URI) {
		throw new Error("MONGO_URI is missing from server/.env");
	}

	await mongoose.connect(process.env.MONGO_URI, {
		serverSelectionTimeoutMS: 10000,
	});
	console.log("Connected to MongoDB");

	app.listen(port, () => {
		console.log(`Server running on http://localhost:${port}`);
	});
}

startServer().catch((error) => {
	console.error("Unable to start server:", error.message);
	process.exit(1);
});
