import express from "express";
import { getProducts, getProductById, createProduct, updateProduct, 
    deleteProduct } from "../controllers/productController";
import { verifyToken, authorizeRoles } from "../middleware/authMiddleware";
import { body, validationResult } from "express-validator";
import { verify } from "jsonwebtoken";

const router = express.Router();

router.get("/", getProducts);
router.get("/:id", getProductById);

router.post("/", verifyToken, authorizeRoles("admin"),
[
    body("name").trim().notEmpty()
    .withMessage("Product name is required."),

    body("description").trim().notEmpty()
    .withMessage("Description is required"),

    body("category").trim().notEmpty()
    .withMessage("Category is required."),

    body("price").isFloat({min:0})
    .withMessage("Price must be a non-negative number."),

    body("stock").isInt({min:0})
    .withMessage("Stock must be a non-negative integer.")
],
(req,res,next)=>{
    import("express-validator").then(({validationResult}) => {
        const errors = validationResult(req);

        if(!errors.isEmpty()){
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }
        createProduct(req,res,next);
    }).catch(next);
 }
);

router.put("/:id", verifyToken, authorizeRoles("admin"), updateProduct);

router.delete("/:id", verifyToken, authorizeRoles("admin"), deleteProduct);

export default router;