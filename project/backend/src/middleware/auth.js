const jwt = require("jsonwebtoken");
const { jwtSecret } = require("../config");

const authRequired = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "No token provided" });
    }

    const token = authHeader.substring(7);
    
    const decoded = jwt.verify(token, jwtSecret);
    
    // Attach full user info to request
    req.user = {
      sub: decoded.sub || decoded.id || decoded._id,
      id: decoded.sub || decoded.id || decoded._id,
      role: decoded.role,
      instituteRole: decoded.instituteRole,
      email: decoded.email,
      name: decoded.name,
      companyName: decoded.companyName
    };
    
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Token expired" });
    }
    return res.status(401).json({ error: "Invalid token" });
  }
};

module.exports = { authRequired };
