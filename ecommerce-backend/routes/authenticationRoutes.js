import express from "express";
import { registerUser, loginUser } from "../controllers/authentication.js";
import {body} from 'express-validator';

const router = express.Router();

router.post(
    "/register",
    [
        body("name")
        .trim()
        .notEmpty()
        .withMessage("Name is required"),

        body("email")
        .trim()
        .isEmail()
        .withMessage("Enter a valid email"),

        body("password")
            .isLength({min: 6})
            .withMessage("Password must contain at least 6 characters")       
    ],
    registerUser
);

router.post(
    "/login",
    [
        body("email")
        .isEmail()
        .withMessage("Enter a valid email"),

        body("password")
        .notEmpty()
        .withMessage("Password is required")
    ],
    loginUser
)

export default router;

