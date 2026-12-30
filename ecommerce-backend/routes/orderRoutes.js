import express from "express";
import { createOrder, getMyOrders, getAllOrders,
    getOrderById, updateOrder, deleteOrder
 } from "../controllers/orderController.js";
import { verifyToken, authorizeRoles } from "../middleware/authMiddleware.js";


const router = express.Router();

router.use(verifyToken);
router.post("/", createOrder);
router.get("/my-orders", getMyOrders);
router.get("/admin/all", authorizeRoles("admin"), getAllOrders);
router.put("/:id", authorizeRoles("admin"), deleteOrder);
router.get("/:id", getOrderById);

export default router;
