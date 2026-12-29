import User from '../models/user.js';
import user from '../models/user.js';

export const getMyProfile = async(req, res, next) =>{
    try{
        const user = await User.findById(req.user.id);

        if(!user){
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        res.status(200).json({
            success: true,
            user
        });
    } catch(error){
        next(error);
    }
};

export const updateMyProfile = async (req, res, next) =>{
    try{
        const {name, phone, address} = req.body;

        const updates = {};

        if(name !== undefined)updates.name = name;
        if(phone !== undefined)updates.phone = phone;
        if(address !== undefined)updates.address = address;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            updates,{
                new: true,
                runValidators: true
            }
        );

        if(!user){
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            user
        });

    } catch(error){
        next(error);
    }
};

export const deleteMyProfile = async(req, res, next) =>{
    try{
        const user = await User.findByIdAndDelete(req.user.id);

        if(!user){
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Account deleted successfully."
        });
    } catch(error){
        next(error)
    }
};

export const getAllUsers = async(req, res, next) =>{
    try {
        const users = await User.find();

    res.status(200).json({
        success: true,
        count: users.length,
        users
    });
  } catch(error){
    next(error)
 }
}
