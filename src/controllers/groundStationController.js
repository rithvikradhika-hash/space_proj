import { prisma } from "../config/db.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

const validateCoordinates = (latitude, longitude, altitude) => {
    if (latitude !== undefined) {
        if (typeof latitude !== "number" || isNaN(latitude) || latitude < -90 || latitude > 90) {
            throw new AppError("Latitude must be a valid number between -90 and 90", 400);
        }
    }
    if (longitude !== undefined) {
        if (typeof longitude !== "number" || isNaN(longitude) || longitude < -180 || longitude > 180) {
            throw new AppError("Longitude must be a valid number between -180 and 180", 400);
        }
    }
    if (altitude !== undefined && altitude !== null) {
        if (typeof altitude !== "number" || isNaN(altitude)) {
            throw new AppError("Altitude must be a valid number", 400);
        }
    }
};

const createGroundStation = asyncHandler(async (req, res) => {
    const { name, latitude, longitude, altitude } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
        throw new AppError("Name is required", 400);
    }
    if (latitude === undefined || longitude === undefined) {
        throw new AppError("Latitude and longitude are required", 400);
    }

    validateCoordinates(latitude, longitude, altitude);

    const groundStation = await prisma.groundStation.create({
        data: {
            name: name.trim(),
            latitude,
            longitude,
            altitude: altitude !== undefined && altitude !== null ? altitude : 0,
            userId: req.userId,
        },
    });

    res.status(201).json({
        status: "success",
        data: { groundStation },
    });
});

const getGroundStations = asyncHandler(async (req, res) => {
    const groundStations = await prisma.groundStation.findMany({
        where: { userId: req.userId },
        orderBy: { createdAt: "desc" },
    });

    res.status(200).json({
        status: "success",
        results: groundStations.length,
        data: { groundStations },
    });
});

const getGroundStationById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const groundStation = await prisma.groundStation.findFirst({
        where: {
            id,
            userId: req.userId,
        },
    });

    if (!groundStation) {
        throw new AppError("Ground station not found", 404);
    }

    res.status(200).json({
        status: "success",
        data: { groundStation },
    });
});

const updateGroundStation = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, latitude, longitude, altitude } = req.body;

    const existingStation = await prisma.groundStation.findFirst({
        where: {
            id,
            userId: req.userId,
        },
    });

    if (!existingStation) {
        throw new AppError("Ground station not found", 404);
    }

    if (name !== undefined && (typeof name !== "string" || !name.trim())) {
        throw new AppError("Name cannot be empty", 400);
    }

    validateCoordinates(latitude, longitude, altitude);

    const updateData = {};
    if (name !== undefined) updateData.name = name.trim();
    if (latitude !== undefined) updateData.latitude = latitude;
    if (longitude !== undefined) updateData.longitude = longitude;
    if (altitude !== undefined) updateData.altitude = altitude;

    const updatedStation = await prisma.groundStation.update({
        where: { id },
        data: updateData,
    });

    res.status(200).json({
        status: "success",
        data: { groundStation: updatedStation },
    });
});

const deleteGroundStation = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const existingStation = await prisma.groundStation.findFirst({
        where: {
            id,
            userId: req.userId,
        },
    });

    if (!existingStation) {
        throw new AppError("Ground station not found", 404);
    }

    await prisma.groundStation.delete({
        where: { id },
    });

    res.status(204).send();
});

export {
    createGroundStation,
    getGroundStations,
    getGroundStationById,
    updateGroundStation,
    deleteGroundStation,
};
