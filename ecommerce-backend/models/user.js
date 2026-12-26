import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required!"],
            trim: true
        },
        
        email: {
            type: String,
            required: [true, "Email is required!"],
            unique: true,
            lowercase: true,
            trim: true
        },
        
        password: {
            type: String,
            enum: ["user", "admin"],
            default: "user"
        },

        phone: {
            type: String,
            trim: true,
            default: ""
        },

        address: {
            type: String,
            trim: true,
            default: ""
        }
    },
    {timestamps: true}
);

const user = mongoose.model("User", userSchema);

export default User;