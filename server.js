import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./auth.routes.js";
import connectDB from "./db.js";
import cookieParser from "cookie-parser";

dotenv.config();

const startServer = async () => {
  const app = express();

  // ✅ CORRECT CORS (NO WILDCARD)
  app.use(
    cors({
      origin: "http://localhost:5173",
      credentials: true,
    })
  );

  app.use(cookieParser());
  app.use(express.json());

  await connectDB();

  app.use("/auth", authRoutes);

  app.listen(5000, () => {
    console.log("🚀 Server running on port 5000");
  });
};

startServer();
