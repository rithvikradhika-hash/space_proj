import bcrypt from "bcryptjs";
import { prisma } from "../config/db.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
    generateAccessToken,
    generateRefreshToken,
    hashToken,
} from "../services/token.service.js";

const getCookieOptions = () => {
    const expiryDays = parseInt(process.env.REFRESH_TOKEN_EXPIRY_DAYS || "7", 10);
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: expiryDays * 24 * 60 * 60 * 1000,
    };
};

const createSessionAndSendTokens = async (user, res, statusCode = 200) => {
    const accessToken = generateAccessToken(user.id);
    const rawRefreshToken = generateRefreshToken();
    const refreshTokenHash = hashToken(rawRefreshToken);

    const expiryDays = parseInt(process.env.REFRESH_TOKEN_EXPIRY_DAYS || "7", 10);
    const expiresAt = new Date(Date.now() + expiryDays * 24 * 60 * 60 * 1000);

    await prisma.session.create({
        data: {
            userId: user.id,
            refreshTokenHash,
            expiresAt,
            revoked: false,
        },
    });

    res.cookie("refreshToken", rawRefreshToken, getCookieOptions());

    return res.status(statusCode).json({
        accessToken,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
        },
    });
};

const register = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        throw new AppError("Name, email, and password are required", 400);
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        throw new AppError("Invalid email format", 400);
    }

    if (password.length < 8) {
        throw new AppError("Password must be at least 8 characters long", 400);
    }

    const userExists = await prisma.user.findUnique({
        where: { email: email },
    });

    if (userExists) {
        throw new AppError("User already exists with this email", 400);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
        data: {
            name,
            email,
            password: hashedPassword,
        },
    });

    await createSessionAndSendTokens(user, res, 201);
});

const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        throw new AppError("Email and password are required", 400);
    }

    const user = await prisma.user.findUnique({
        where: { email: email },
    });

    if (!user) {
        throw new AppError("Invalid email or password", 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        throw new AppError("Invalid email or password", 401);
    }

    await createSessionAndSendTokens(user, res, 200);
});

const refresh = asyncHandler(async (req, res) => {
    const rawRefreshToken = req.cookies?.refreshToken;

    if (!rawRefreshToken) {
        res.clearCookie("refreshToken");
        throw new AppError("Invalid or expired session", 401);
    }

    const refreshTokenHash = hashToken(rawRefreshToken);

    const session = await prisma.session.findFirst({
        where: {
            refreshTokenHash,
            revoked: false,
            expiresAt: { gt: new Date() },
        },
    });

    if (!session) {
        res.clearCookie("refreshToken");
        throw new AppError("Invalid or expired session", 401);
    }

    const newAccessToken = generateAccessToken(session.userId);
    const newRawRefreshToken = generateRefreshToken();
    const newRefreshTokenHash = hashToken(newRawRefreshToken);

    const expiryDays = parseInt(process.env.REFRESH_TOKEN_EXPIRY_DAYS || "7", 10);
    const expiresAt = new Date(Date.now() + expiryDays * 24 * 60 * 60 * 1000);

    await prisma.session.update({
        where: { id: session.id },
        data: {
            refreshTokenHash: newRefreshTokenHash,
            expiresAt,
        },
    });

    res.cookie("refreshToken", newRawRefreshToken, getCookieOptions());

    res.status(200).json({
        accessToken: newAccessToken,
    });
});

const logout = asyncHandler(async (req, res) => {
    const rawRefreshToken = req.cookies?.refreshToken;

    if (rawRefreshToken) {
        const refreshTokenHash = hashToken(rawRefreshToken);
        await prisma.session.updateMany({
            where: { refreshTokenHash },
            data: { revoked: true },
        });
    }

    res.clearCookie("refreshToken");
    res.status(204).send();
});

export { register, login, refresh, logout };