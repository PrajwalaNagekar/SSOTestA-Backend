// import jwt from "jsonwebtoken"; // ✅ MISSING LINE

// export const authMiddleware = (req, res, next) => {
//   const token = req.cookies.token;

//   if (!token) {
//     return res.status(401).json({ message: "Unauthorized" });
//   }

//   try {
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     console.log("decoded =====", decoded);

//     req.user = decoded;
//     next();
//   } catch (err) {
//     console.error("JWT ERROR:", err.message);
//     return res.status(401).json({ message: "Invalid token" });
//   }
// };



import jwt from "jsonwebtoken";

export const authMiddleware = (req, res, next) => {
  try {
    // 1. Check for token in cookies first
    let token = req.cookies?.token;
    
    // 2. If not in cookies, check Authorization header (for API calls)
    if (!token && req.headers.authorization) {
      const authHeader = req.headers.authorization;
      if (authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      }
    }
    
    if (!token) {
      return res.status(401).json({ 
        message: "No authentication token provided" 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    
    next();
  } catch (err) {
    console.error("Auth middleware error:", err.message);
    
    if (err.name === "JsonWebTokenError") {
      return res.status(401).json({ 
        message: "Invalid token" 
      });
    }
    
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ 
        message: "Token expired" 
      });
    }
    
    res.status(500).json({ 
      message: "Authentication failed" 
    });
  }
};