
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "./User.js";
import { authMiddleware } from "./authMiddleware.js";

const router = express.Router();

/**
 * REGISTER
 */
router.post("/register", async (req, res) => {
    console.log(req.body,"body")
  const { name, email, password } = req.body;

  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ message: "User already exists" });

  const hashedPassword = await bcrypt.hash(password, 10);

  await User.create({ name, email, password: hashedPassword });

  res.json({ message: "Registered successfully" });
});

/**
 * LOGIN
 */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !user.password) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // 🔑 JWT TOKEN
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
console.log(token,"token")
    // 🍪 STORE TOKEN IN COOKIE
    res.cookie("token", token, {
      // httpOnly: true,                 // cannot access via JS
      secure: false,                  // true in production (HTTPS)
      sameSite: "lax",                // "none" for cross-site SSO
      maxAge: 60 * 60 * 1000,          // 1 hour
    });

    res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/me", authMiddleware, async (req, res) => {
  try {
    console.log(req.user.userId ,"eq.user.userId")
    const user = await User.findById(req.user.userId).select("-password");
console.log(user,"user")
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      id: user._id,
      name: user.name,
      email: user.email,
    });
  } catch (err) {
    console.error("ME API ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
