
const User = require("../models/user");
const UserSession = require("../models/userSession");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Create a session and generate JWT token
const createUserSession = async (user) => {
  // Close older active sessions for this user
  const now = new Date();

  await UserSession.updateMany(
    {
      user: user._id,
      status: "active"
    },
    {
      $set: {
        endedAt: now,
        lastActivityAt: now,
        status: "expired"
      }
    }
  );

  const session = await UserSession.create({
    user: user._id,
    startedAt: now,
    lastActivityAt: now,
    status: "active"
  });

  const token = jwt.sign(
    {
      id: user._id,
      role: user.role || "user"
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  return token;
};

// User Registration
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please fill all fields"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters"
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "User already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "user"
    });

    const token = await createUserSession(user);

    res.status(201).json({
      message: "Registration successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Registration Error:", error.message);

    res.status(500).json({
      message: "Registration failed"
    });
  }
};

// User Login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please enter email and password"
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = await createUserSession(user);

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || "user"
      }
    });

  } catch (error) {
    console.error("Login Error:", error.message);

    res.status(500).json({
      message: "Login failed"
    });
  }
};

// Get User Profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json({
      message: "Profile fetched successfully",
      user
    });

  } catch (error) {
    console.error("Profile Error:", error.message);

    res.status(500).json({
      message: "Failed to fetch profile"
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getProfile
};
