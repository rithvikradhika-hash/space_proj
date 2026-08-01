import express from "express";
import {
    createGroundStation,
    getGroundStations,
    getGroundStationById,
    updateGroundStation,
    deleteGroundStation,
} from "../controllers/groundStationController.js";
import authenticate from "../middleware/authenticate.js";

const router = express.Router();

router.use(authenticate);

router.post("/", createGroundStation);
router.get("/", getGroundStations);
router.get("/:id", getGroundStationById);
router.patch("/:id", updateGroundStation);
router.delete("/:id", deleteGroundStation);

export default router;
