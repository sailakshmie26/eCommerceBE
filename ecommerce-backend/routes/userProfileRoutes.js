import express from "express";
import { getMyProfile, updateMyProfile, 
    deleteMyProfile, getAllUsers } from "../controllers/userProfile.js";
import { verifyToken, authorizeRoles } from "../middleware/authMiddleware.js";
import { verify } from "jsonwebtoken";

const router = express.Router();

router.get("/me", verifyToken, getMyProfile);

router.put("/me", verifyToken, updateMyProfile);

router.delete("/me", verifyToken, deleteMyProfile);

router.get("/me", verifyToken, authorizeRoles("admin"), getAllUsers);


export default router;