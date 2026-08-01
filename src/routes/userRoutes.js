import express from "express";
import { getMe } from "../controllers/userController.js";
import authenticate from "../middleware/authenticate.js";

const router = express.Router();

router.use(authenticate);

router.get("/me", getMe);

export default router;
