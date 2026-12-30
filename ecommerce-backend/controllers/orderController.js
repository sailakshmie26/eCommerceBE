import Order from "../models/order.js";
import Product from "../models/product.js";

export const createOrder = async (req, res, next) =>{
    const updatedProducts = [];

    try{
        const{items, shippingAddress} = req.body;

        if(
            !Array.isArray(items) ||
            items.length === 0 ||
            !shippingAddress?.trim()
        ){
            return res.status(400).json({
                success: false,
                message: "Valid items and shipping address are required."
            });
        }

        const quantities = new Map();

        for(const item of items){
            if(
                !item.product ||
                !Number.isInteger(item.quantity) ||
                item.quantity < 1
            ){
                return res.status(400).json({
                    success: false,
                    message: "Each item needs a valid product ID and quantity."
                });
            }

            const id = String(item.product);

            quantities.set(
                id,
                (quantities.get(id) || 0) + item.quantity
            );
        } 
        const orderItems = [];
        let totalAmount = 0;

        for(const [productId, quantity] of quantities){
            const product = await Product.findOneAndUpdate(
                {
                    _id: productId,
                    isActive: true,
                    stock: {$gte: quantity}
                },
                {
                    $inc: {stock: -quantity}
                },
                {new: true}
            );

            if(!product){
                const error = new Error(
                    `Product unavailable or insufficient stock: ${productId}`
                );
                error.statusCode = 400;
                throw error;
            }

            updatedProducts.push({
                productId,
                quantity
            });

            orderItems.push({
                product: product._id,
                quantity,
                price: product.price
            });

            totalAmount += product.price * quantity;
        }

        const order = await Order.create({
            user: req.user.id,
            items: orderItems,
            totalAmount,
            shippingAddress
        });

        res.status(201).json({
            success: true,
            message: "Order placed successfully.",
            order
        });
    } catch (error){

        for(const item of updatedProducts){
            await Product.findByIdAndUpdate(
                item.productId,
                {$inc: {stock: item.quantity}}
            ).catch(rollbackError => {
                console.log("Stock rollback failed:", rollbackError.message)
            });
        }
        next(error);
    }
};


export const getMyOrders = async (req, res, next) =>{
    try{
        const orders = await Order.find({
            user: user.id
        }).populate("items.product", "name price image");

        res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });
    } catch(error){
        next(error)
    }
};

//ADMIN
export const getAllOrders = async(req, res, next) =>{
    try{
        const orders = await Order.find()
        .populate("user", "name email")
        .populate("items.product", "name price");

        res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });
    } catch(error){
        next(error)
    }
};

export const getOrderById = async(req, res, next )=>{
    try{
        const order = await Order.findById(req.params.id)
        .populate("items.product", "name price image");

        if(!order){
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        if(
            req.user.role !== "admin" &&
            order.user.toString() !== req.user.id
        ){
            return res.status(403).json({
                success: false,
                message: "You cannot access another user's order."
            });
        }

        res.status(200).json({
            success: true,
            order
        });
    } catch(error){
        next(error);
    }
};

export const updateOrder = async (req, res, next) => {
    try{
        const {status} = req,body;

        const allowedStatuses = [
            "pending",
            "processing",
            "shipped",
            "delivered",
            "cancelled"
        ];

        if(!allowedStatuses.includes(status)){
            return res.status(400).json({
                success: false,
                message: "Invalid order status."
            });
        }
        const order = await Order.findById(req.params.id);

        if(!order){
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        if(order.status === "cancelled"){
            return res.status(400).json({
                success: false,
                message: "Cancelled orders cannot be updated."
            });
        }

        if(status === "cancelled"){
            for(const item of order.items){
                await Product.findByIdAndUpdate(
                    item.product,
                    { $inc: {stock: item.quantity}}
                );
            }
        }

        order.status = status;
        await order.save();

        res.status(200).json({
            success: true,
            message: "Order placed successfully.",
            order
        });
    } catch(error){
        next(error)
    }
};

export const deleteOrder = async (req, res, next) =>{
    try{
        const order = await Order.findById(req.params.id);

        if(!order){
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }


        if(order.status !== "pending"){
            return res.status(400).json({
                succes: false,
                message: "Only pending orders can be deleted."
            });
        }

        for(const item of order.items){
            await Product.findByIdAndUpdate(
                item.product,
                {$inc: {stock: item.quantity}}
            );
        }

        await order.deleteOne();

        res.status(200).json({
            success: true,
            message: "Order deleted successfully."
        });
    } catch(error){
        next(error)
    }
}