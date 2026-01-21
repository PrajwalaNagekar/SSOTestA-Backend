// import express from "express";
// import cors from "cors";
// import dotenv from "dotenv";
// import authRoutes from "./auth.routes.js";
// import connectDB from "./db.js";
// import cookieParser from "cookie-parser";

// dotenv.config();

// const startServer = async () => {
//   const app = express();

//   // ✅ CORRECT CORS (NO WILDCARD)
//   app.use(
//     cors({
//       origin: "http://localhost:5173",
//       credentials: true,
//     })
//   );

//   app.use(cookieParser());
//   app.use(express.json());

//   await connectDB();

//   app.use("/auth", authRoutes);

//   app.listen(5000, () => {
//     console.log("🚀 Server running on port 5000");
//   });
// };

// startServer();


// app.js or server.js
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.js";
import dotenv from "dotenv";

dotenv.config();

const app = express();

// CORS Configuration for SSO
app.use(cors({
  origin: [
    'http://localhost:5173', // App B frontend
    'http://localhost:5174', // App A frontend
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(express.json());
app.use(cookieParser());

// Routes
app.use("/api/auth", authRoutes);

// Test route
app.get("/health", (req, res) => {
  res.json({ 
    status: "OK", 
    app: "App A (SSO Provider)",
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`✅ App A (SSO Provider) running on port ${PORT}`);
  console.log(`🌐 SSO endpoints:`);
  console.log(`   - Login: http://localhost:${PORT}/api/auth/login`);
  console.log(`   - SSO Token Gen: http://localhost:${PORT}/api/auth/generate-sso-token`);
  console.log(`   - SSO Validate: http://localhost:${PORT}/api/auth/validate-sso-token`);
});