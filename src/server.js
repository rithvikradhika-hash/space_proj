import express from "express";
import { config } from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDB, disconnectDB } from "./config/db.js";

// Load environment variables
config();

// Assert required environment variables
if (!process.env.JWT_SECRET) {
    console.error("FATAL ERROR: JWT_SECRET environment variable is missing!");
    process.exit(1);
}

// Import routes & middleware
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import groundStationRoutes from "./routes/groundStationRoutes.js";
import stubRoutes from "./routes/stubRoutes.js";
import AppError from "./utils/AppError.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

// CORS middleware
app.use(cors({
    origin: ["http://localhost:3000", "http://localhost:5173"],
    credentials: true,
}));

// Connect Database
connectDB();

// Body parsing and cookie parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// API Routes
app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/ground-stations", groundStationRoutes);

// TEMPORARY STUBS — replace with real routes once Satellites/Passes/
// Notifications phases are implemented. Prevents frontend 404 crashes
// in the meantime.
app.use("/favorites", stubRoutes);
app.use("/passes", stubRoutes);
app.use("/notifications", stubRoutes);

// Catch-all 404 handler
app.use((req, res, next) => {
    next(new AppError(`Cannot find ${req.originalUrl} on this server!`, 404));
});

// Centralized Error Handling Middleware (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 5001;
const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

process.on("unhandledRejection", async (err) => {
    console.error("Unhandled rejection:", err);
    server.close(async () => {
        await disconnectDB();
        process.exit(1);
    });
});

process.on("uncaughtException", async (err) => {
    console.error("Uncaught exception:", err);
    await disconnectDB();
    process.exit(1);
});

process.on("SIGTERM", async () => {
    console.log("SIGTERM received, shutting down gracefully");
    server.close(async () => {
        await disconnectDB();
        process.exit(0);
    });
});