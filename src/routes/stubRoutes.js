import express from "express";
import authenticate from "../middleware/authenticate.js";

const router = express.Router();
router.use(authenticate);

router.get("/", (req, res) => {
    res.status(200).json({ status: "success", data: { items: [] } });
});

export default router;
