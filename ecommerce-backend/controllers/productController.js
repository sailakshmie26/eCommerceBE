import Product from "../models/product.js";

export const getProducts = async (req, res, next) =>{
    try{
        const {
            search, category, minPrice, maxPrice,
            sortBy = "createdAt", order = "desc", 
            page = 1, limit =10
        } = req.query;

        const filter = {
            isActive: true
        };

        if(search){
            filter.$or = [
                {name: {$regex: search, $options: "i"}},
                {category: {$regex: search, $options: "i"}}
            ];
        }

        if(category){
            filter.category = {
                $regex: `^${category}$`,
                $options: "i"
            };
        }

        if(minPrice !== undefined || maxPrice !== undefined){
            filter.price = {};

            if(minPrice !== undefined){
                filter.price.$gte = Number(minPrice)
            }

            if(maxPrice !== undefined){
                filter.price.$lte = Number(maxPrice);
            }
        }

        const allowedSortFields = ["name", "price", "cretedAt"];

        if(!allowedSortFields.includes(sortBy)){
            return resizeBy.status(400).json({
                success: false,
                message: "Invalid sorting field."
            });
        }

        const sortOrder = order === "asc" ? 1: -1;

        const pageNumber = Math.max(1, Number(page));
        const limitNumber = Math.min(100, Math.max(1, Number(limit)));

        if(
          !Number.isFinite(pageNumber) || 
          !Number.isFinite(limitNumber) || 
        (minPrice !== undefined && 
          (!Number.isFinite(Number(minPrice)) || Number(minPrice) < 0)) ||
        (maxPrice !== undefined &&
          (!Number.isFinite(Number(maxPrice)) || Number(maxPrice) < 0))
        ){
    
        return res.status(400).json({
            success: false,
            message: "Invalid filter or pagination values."
        });
    }
   if(
    minPrice !== undefined &&
    maxPrice !== undefined &&
    Number(minPrice) > Number(maxPrice)
   ){
    return res.status(400).json({
        success: false,
        message: "Minimum price cannot exceed maximum price."
    })
   }

   const products = await Product.find(filter)
   .sort({ [sortBy]: sortOrder})
   .skip((pageNumber - 1) * limitNumber)
   .limit(limitNumber);

   const totalProducts = await Product.countDocuments(filter);

   res.status(200).json({
    success: true,
    totalProducts,
    currentPage: pageNumber,
    totalPages: Math.ceil(totalProducts / limitNumber),
    products
   });
   
    } catch(error){
        next(error)
    }
}
    export const getProductById = async(req, res, next) => {
        try{
            const product = await Product.findOne({
                _id: req.params.id,
                isActive: true
            });

            if(!product) {
                return res.status(404).json({
                    success: false,
                    message: "Product not found."
                });
            }

            res.status(200).json({
                success: true,
                product
            });
        } catch(error){
            next(error);
        }
    }

    export const createProduct = async (req, res, next) =>{
        try{
            const product = await Product.create(req.body);

            res.status(201).json({
                success: true,
                message: "Product created successfully.",
                product
            });
        } catch(error){
            next(error);
        }
    };

    export const updateProduct = async (req, res, next)=>{
        try{
            const product = await Product.findByIdAndUpdate(
                req.params.id,
                req.body,
                {
                    new: true,
                    runValidators: true
                }
            );

            if(!product){
                return res.status(404).json({
                    success: false,
                    message: "Product not found."
                });
            }

            res.status(200).json({
                success: true,
                message: "Product updated successfully.",
                product
            });
        } catch(error){
            next(error)
        }
    };

    export const deleteProduct = async(req, res, next)=>{
        try{
            const product = await Product.findByIdAndDelete(req.params.id);

            if(!product){
                return res.status(404).json({
                    success: false,
                    message: "Product not found."
                });
            }

            res.status(200).json({
                success: true,
                message: "Product deketed successfully."
            });
        } catch(error){
            next(error);
        }
    }
