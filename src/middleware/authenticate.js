import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";

const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return next(new AppError("Unauthorized: Missing or invalid token format", 401));
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (err) {
        return next(new AppError("Unauthorized: Invalid or expired token", 401));
    }
};

export default authenticate;
