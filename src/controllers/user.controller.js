import {asyncHandler} from '../utils/asyncHandler.js'
import {apiError} from '../utils/apiError.js'
import {uploadOnClodinary} from '../utils/cloudinary.js'
import { apiResponse } from '../utils/apiResponse.js';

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

    if(fullName===""){
        throw new apiError(400,"fullName should be not empty");
    }
    if(email===""){
        throw new apiError(400,"email should be not empty");
    }
    if(username===""){
        throw new apiError(400,"username should be not empty");
    }
    if(password===""){
        throw new apiError(400,"password should be not empty");
    }

    const exist = User.findOne({
        $or: [{username},{email}] 
    })

    if(exist){
        throw new apiError(409, "user with this username and email is already exist");
    }

    const avatarlocalPath = req.files?.avatar[0]?.path;
    const coverImagelocalPath = req.files?.coverImage[0]?.path;
    if(!avatarlocalPath){
        throw new apiError(402,"Avaatar file is required");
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
        coverImage: coverImage?.url || "",
        email,
        password,
        username: username.toLowerCase(),
    })

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    );

    if(!createdUser){
        apiError(500,"Something went wrong");
    }

    return res.status(201).json(
        new apiRespinse(200,createdUser,"user registered successfully")

    )

})

export {registerUser};