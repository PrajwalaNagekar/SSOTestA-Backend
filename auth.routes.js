
// import express from "express";
// import bcrypt from "bcryptjs";
// import jwt from "jsonwebtoken";
// import User from "./User.js";
// import { authMiddleware } from "./authMiddleware.js";

// const router = express.Router();

// /**
//  * REGISTER
//  */
// router.post("/register", async (req, res) => {
//     console.log(req.body,"body")
//   const { name, email, password } = req.body;

//   const exists = await User.findOne({ email });
//   if (exists) return res.status(409).json({ message: "User already exists" });

//   const hashedPassword = await bcrypt.hash(password, 10);

//   await User.create({ name, email, password: hashedPassword });

//   res.json({ message: "Registered successfully" });
// });

// /**
//  * LOGIN
//  */
// router.post("/login", async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     const user = await User.findOne({ email });
//     if (!user || !user.password) {
//       return res.status(401).json({ message: "Invalid credentials" });
//     }

//     const isMatch = await bcrypt.compare(password, user.password);
//     if (!isMatch) {
//       return res.status(401).json({ message: "Invalid credentials" });
//     }

//     // 🔑 JWT TOKEN
//     const token = jwt.sign(
//       { userId: user._id, email: user.email },
//       process.env.JWT_SECRET,
//       { expiresIn: "1h" }
//     );
// console.log(token,"token")
//     // 🍪 STORE TOKEN IN COOKIE
//     res.cookie("token", token, {
//       // httpOnly: true,                 // cannot access via JS
//       secure: false,                  // true in production (HTTPS)
//       sameSite: "lax",                // "none" for cross-site SSO
//       maxAge: 60 * 60 * 1000,          // 1 hour
//     });

//     res.status(200).json({
//       message: "Login successful",
//       user: {
//         id: user._id,
//         name: user.name,
//         email: user.email,
//       },
//     });
//   } catch (err) {
//     console.error("Login error:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// });

// router.get("/me", authMiddleware, async (req, res) => {
//   try {
//     console.log(req.user.userId ,"eq.user.userId")
//     const user = await User.findById(req.user.userId).select("-password");
// console.log(user,"user")
//     if (!user) {
//       return res.status(404).json({ message: "User not found" });
//     }

//     res.status(200).json({
//       id: user._id,
//       name: user.name,
//       email: user.email,
//     });
//   } catch (err) {
//     console.error("ME API ERROR:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// });

// export default router;

// // In App A's backend (Express.js)
// const jwt = require('jsonwebtoken');

// // Generate SSO token endpoint
// app.post('/auth/generate-sso-token', authenticateToken, async (req, res) => {
//   try {
//     const user = req.user; // From authentication middleware
    
//     // Create SSO token (short-lived, 5 minutes)
//     const ssoToken = jwt.sign(
//       {
//         userId: user.id,
//         email: user.email,
//         name: user.name,
//         iss: 'app-a', // Issuer
//         aud: 'app-b', // Audience (App B)
//         exp: Math.floor(Date.now() / 1000) + (5 * 60) // 5 minutes expiration
//       },
//       process.env.SSO_JWT_SECRET
//     );
    
//     res.json({ ssoToken });
//   } catch (error) {
//     console.error('SSO token generation error:', error);
//     res.status(500).json({ message: 'Failed to generate SSO token' });
//   }
// });

// // Validate SSO token endpoint (called by App B)
// app.get('/api/validate-sso-token', async (req, res) => {
//   try {
//     const { token } = req.query;
    
//     if (!token) {
//       return res.status(400).json({ valid: false, message: 'Token is required' });
//     }
    
//     // Verify the JWT token
//     const decoded = jwt.verify(token, process.env.SSO_JWT_SECRET);
    
//     // Additional checks
//     if (decoded.iss !== 'app-a' || decoded.aud !== 'app-b') {
//       return res.status(401).json({ valid: false, message: 'Invalid token issuer/audience' });
//     }
    
//     // Get user data from database
//     const user = await User.findById(decoded.userId);
    
//     if (!user) {
//       return res.status(404).json({ valid: false, message: 'User not found' });
//     }
    
//     res.json({
//       valid: true,
//       user: {
//         id: user._id,
//         email: user.email,
//         name: user.name,
//         // Add any other necessary user data
//       }
//     });
    
//   } catch (error) {
//     if (error instanceof jwt.JsonWebTokenError) {
//       return res.status(401).json({ valid: false, message: 'Invalid or expired token' });
//     }
//     console.error('Token validation error:', error);
//     res.status(500).json({ valid: false, message: 'Token validation failed' });
//   }
// });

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
  console.log(req.body, "body");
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
    console.log(token, "token");

    // 🍪 STORE TOKEN IN COOKIE
    res.cookie("token", token, {
      httpOnly: true, // Enable for security
      secure: process.env.NODE_ENV === "production", // true in production
      sameSite: "lax",
      maxAge: 60 * 60 * 1000, // 1 hour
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

/**
 * GET CURRENT USER
 */
router.get("/me", authMiddleware, async (req, res) => {
  try {
    console.log(req.user.userId, "req.user.userId");
    const user = await User.findById(req.user.userId).select("-password");
    console.log(user, "user");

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

/**
 * GENERATE SSO TOKEN (For App B)
 */
router.post("/generate-sso-token", authMiddleware, async (req, res) => {
  try {
    console.log(req.user,"req.user")
    const user = req.user; // From authMiddleware

    // Create SSO token (short-lived, 5 minutes)
    const ssoToken = jwt.sign(
      {
        userId: user.userId,
        email: user.email,
        name: user.name,
        iss: 'app-a', // Issuer
        aud: 'app-b', // Audience (App B)
        exp: Math.floor(Date.now() / 1000) + (5 * 60) // 5 minutes expiration
      },
      process.env.SSO_JWT_SECRET || process.env.JWT_SECRET, // Use SSO secret or fallback to JWT secret
      { algorithm: 'HS256' }
    );
    
    console.log("Generated SSO token for user:", user.email);
    
    res.json({ 
      ssoToken,
      user: {
        id: user.userId,
        email: user.email,
        name: user.name
      }
    });
  } catch (error) {
    console.error('SSO token generation error:', error);
    res.status(500).json({ message: 'Failed to generate SSO token' });
  }
});

/**
 * VALIDATE SSO TOKEN (Called by App B)
 */
router.get("/validate-sso-token", async (req, res) => {
  try {
    const { token } = req.query;
    
    if (!token) {
      return res.status(400).json({ 
        valid: false, 
        message: 'Token is required' 
      });
    }
    
    console.log("Validating SSO token:", token.substring(0, 20) + "...");
    
    // Verify the JWT token
    const decoded = jwt.verify(
      token, 
      process.env.SSO_JWT_SECRET || process.env.JWT_SECRET
    );
    
    // Additional checks
    if (decoded.iss !== 'app-a') {
      return res.status(401).json({ 
        valid: false, 
        message: 'Invalid token issuer' 
      });
    }
    
    if (decoded.aud !== 'app-b') {
      return res.status(401).json({ 
        valid: false, 
        message: 'Invalid token audience' 
      });
    }
    
    // Check expiration
    if (decoded.exp < Math.floor(Date.now() / 1000)) {
      return res.status(401).json({ 
        valid: false, 
        message: 'Token expired' 
      });
    }
    
    // Get user data from database
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.status(404).json({ 
        valid: false, 
        message: 'User not found' 
      });
    }
    
    console.log("SSO token validated for user:", user.email);
    
    res.json({
      valid: true,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
      }
    });
    
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      console.log("JWT validation error:", error.message);
      return res.status(401).json({ 
        valid: false, 
        message: 'Invalid or expired token' 
      });
    }
    
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ 
        valid: false, 
        message: 'Token expired' 
      });
    }
    
    console.error('SSO token validation error:', error);
    res.status(500).json({ 
      valid: false, 
      message: 'Token validation failed' 
    });
  }
});

/**
 * LOGOUT
 */
router.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });
  
  res.json({ message: "Logged out successfully" });
});

/**
 * CHECK SESSION (For frontend to verify if user is logged in)
 */
router.get("/check-session", authMiddleware, (req, res) => {
  res.json({ 
    loggedIn: true, 
    user: req.user 
  });
});

export default router;