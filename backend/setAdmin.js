
require("dotenv").config();

const mongoose = require("mongoose");
const readline = require("readline");
const User = require("./models/user");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function makeAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected Successfully!");

    rl.question("Enter your registered account email: ", async (email) => {
      try {
        const user = await User.findOneAndUpdate(
          { email: email.trim().toLowerCase() },
          { $set: { role: "admin" } },
          { new: true }
        );

        if (!user) {
          console.log("Account not found. Please check the email.");
        } else {
          console.log("Admin role assigned successfully!");
          console.log("Account:", user.email);
          console.log("Role:", user.role);
        }
      } catch (error) {
        console.error("Update failed:", error.message);
      } finally {
        rl.close();
        await mongoose.disconnect();
      }
    });
  } catch (error) {
    console.error("Database connection failed:", error.message);
    rl.close();
  }
}

makeAdmin();
