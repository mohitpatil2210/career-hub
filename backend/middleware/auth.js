const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();

module.exports = async function (req, res, next) {
  const token =
    req.header("Authorization") && req.header("Authorization").split(" ")[1];
  if (!token)
    return res.status(401).json({ msg: "No token, authorization denied" });
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "change_this_secret",
    );

    // Check if user is blocked or inactive
    const User = require("../models/User");
    const user = await User.findById(decoded.user.id).select("isBlocked blockReason lastLogin");

    if (user) {
      if (!user.isBlocked && user.lastLogin) {
        const sixMonths = 180 * 24 * 60 * 60 * 1000;
        if (Date.now() - new Date(user.lastLogin).getTime() > sixMonths) {
          user.isBlocked = true;
          user.blockReason = "inactivity";
          await user.save();
        }
      }
      if (user.isBlocked) {
        const msg = user.blockReason === "inactivity"
          ? "Your account was deactivated due to 6 months of inactivity. Please log in again to reactivate."
          : "Your account is blocked. Please contact admin.";
        return res.status(403).json({ msg });
      }
    }

    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ msg: "Token is not valid" });
  }
};
