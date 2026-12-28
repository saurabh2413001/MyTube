import { asyncHandler } from "../utils/asyncHandler.js";
import { apiError } from "../utils/apiError.js";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";



export const verifyJWT = asyncHandler(async (req, res, nexr) => {
    try {
        const token = req.cookies?.accessToken || req.header("Autherization")?.replace("Bearer ","")
        if(!token){
            throw new apiError(400, "Unautherize request");
        }
    
        const decodedToken = await jwt.verify(token, proccess.env.ACCESS_TOKEN_SECRET)
        const user = await findById(decodedToken?._id)
        .select("-password -refreshToken")
        if(!user){
            throw new apiError(400,"Invalid Access Token");
        }
        req.user = user;
        next();
    } catch (error) {
        throw new apiError(401,error?.message || "Invalid Access Token")
    }
})