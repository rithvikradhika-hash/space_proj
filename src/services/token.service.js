import jwt from "jsonwebtoken";
import crypto from "crypto";

const generateAccessToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: process.env.ACCESS_TOKEN_EXPIRY || "15m",
    });
};

const generateRefreshToken = () => {
    return crypto.randomBytes(40).toString("hex");
};

const hashToken = (token) => {
    return crypto.createHash("sha256").update(token).digest("hex");
};

export { generateAccessToken, generateRefreshToken, hashToken };
