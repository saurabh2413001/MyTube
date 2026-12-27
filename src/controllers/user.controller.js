import {asyncHandler} from '../utils/asyncHandler.js'
import {apiError} from '../utils/apiError.js'
import {uploadOnClodinary} from '../utils/cloudinary.js'
import { apiResponse } from '../utils/apiResponse.js';
import {User} from "../models/user.model.js";

const registerUser = asyncHandler( async (req,res) => {
    //get user details from frontend
    //validation
    //user already exist or not
    //check for immages or check for avtar
    // if yes then upload images to cloudinary
    //create user object
    //remove password and refresh token field from response
    //check for user creation
    //if yes return response otherwise send error


    const {username, email, fullName, password} = req.body
    console.log("Email: ",email);

    if ([fullName, email, username, password].some(
        (field) => typeof field !== "string" || field.trim() === ""
    )) {
        throw new apiError(400, "All fields are required");
    }
    const exist = await User.findOne({
        $or: [{username},{email}] 
    })

    if(exist){
        throw new apiError(409, "user with this username and email is already exist");
    }

    const avatarlocalPath = req.files?.avatar?.[0]?.path;
    const coverImagelocalPath = req.files?.coverImage?.[0]?.path;
    if(!avatarlocalPath){
        throw new apiError(402,"Avatar file is required");
    }

    const avatar = await uploadOnClodinary(avatarlocalPath);
    const coverImage = await uploadOnClodinary(coverImagelocalPath);

    if(!avatar){
        throw new apiError(402,"Avatar file is required");
    }
    if(!coverImage){
        throw new apiError(402,"coverImage file is required");
    }

    const user = await User.create({
        fullName,
        avatar: avatar.url,
        coverImage: coverImage?.url,
        email,
        password,
        username: username.toLowerCase(),
    })

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    );

    if(!createdUser){
       throw new apiError(500,"Something went wrong");
    }

    return res.status(201).json(
        new apiResponse(200,createdUser,"user registered successfully")

    )

})

export {registerUser};