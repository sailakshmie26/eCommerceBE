import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
    {
        name:{
            type: String,
            required: [true, "Prpduct name is required"],
            trim: true
        },
        description: {
            type: String,
            required: [true, "Description is required"],
            trim: true
        },
        category: {
            type: String,
            required: [true, "Category is required"],
            trim: true
        },
        price: {
            type: Number,
            required: true,
            min:0
        },
        stock: {
            type: Number,
            required: true,
            min:0,
            default: 0
        },
        image: {
            type: String,
            default: ""
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {timestamps: true}
)

productSchema.index({ name: "text", category: "text"});
const Product = mongoose.model("Product", productSchema);
export default Product;
