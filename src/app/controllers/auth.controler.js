const redis = require("../config/cache");
const userModel = require("../models/userModel");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const registerUser = async (req, res) => {
  try {
    const { username, phonenumber, email, password } = req.body;

    const isUserExist = await userModel.findOne({
      $or: [{ username }, { email }],
    });
    if (isUserExist) {
      res.status(442).json({
        message: "User already exist",
      });
      return;
    }
    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(password, salt);

    const user = await userModel.create({
      username,
      phonenumber,
      email,
      fullName: {
        firstName,
        lastName,
      },
      password: hashPassword,
    });

    const token = jwt.sign(
      {
        _id: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "strict",
      secure: true,
    });

    const userObj = user.toObject();
    delete userObj.password;

    res.status(200).json({
      message: "User created",
      status: true,
      user,
    });
  } catch (error) {
    res.status(401).json({
      message: error.message,
      status: false,
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    let user = await userModel.findOne({
      $or: [{ username }, { email }],
    });

    if (!user) {
      res.status(401).json({
        message: "user not exists!",
        success: false,
      });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      res.status(404).json({
        message: "Invalid credentials",
        status: false,
      });
      return;
    }

    const token = jwt.sign(
      { id: user._id },
      { role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    const userObj = user.toObject();
    delete userObj.password;

    res.cookie("token", token);
    res.status(200).json({
      message: "user login successfully",
      status: true,
    });
  } catch (error) {
    res.status.json({
      message: message.error,
      status: false,
    });
  }
};

const logoutUser = async (req, res) => {
  try {
    const token = req.cookies?.token;
    if (token) {
      const decoded = jwt.decode(token);
      console.log(decoded);

      if (!decoded || !decoded.exp) {
        res.status(400).json({ error: "Invalid token" });
        return;
      }
      const ttl = decoded.exp - Math.floor(Date.now() / 1000);
      await redis.set(`blacklist:${token}`, "true", "EX", ttl);
    }

    res.clearCookie("token");
    res.status(201).json({
      message: "user logout successfully",
      success: true,
    });
  } catch (err) {
    console.error("Logout failed:", err);
    return res.status(500).json({ error: "Failed to logout" });
  }
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
};
