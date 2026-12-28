import { asyncHandler } from '../utils/asyncHandler.js';
import { apiError } from '../utils/apiError.js';
import { uploadOnClodinary } from '../utils/cloudinary.js';
import { apiResponse } from '../utils/apiResponse.js';
import { User } from '../models/user.model.js';

const registerUser = asyncHandler(async (req, res) => {

    // Get user details
    const { username, email, fullName, password } = req.body;

    // Validate required fields
    if ([fullName, email, username, password].some(
        (field) => typeof field !== "string" || field.trim() === ""
    )) {
        throw new apiError(400, "All fields are required");
    }

    // Check if user already exists
    const exist = await User.findOne({
        $or: [
            { username: username.toLowerCase() },
            { email }
        ]
    });

    if (exist) {
        throw new apiError(409, "User with this username or email already exists");
    }

    // Get uploaded file paths
    const avatarlocalPath = req.files?.avatar?.[0]?.path;
    const coverImagelocalPath = req.files?.coverImage?.[0]?.path;

    console.log("Avatar Path:", avatarlocalPath);
    console.log("Cover Path:", coverImagelocalPath);

    // Validate avatar
    if (!avatarlocalPath) {
        throw new apiError(400, "Avatar file is required");
    }

    // Upload avatar to Cloudinary
    const avatar = await uploadOnClodinary(avatarlocalPath);

    if (!avatar?.url) {
        throw new apiError(500, "Avatar upload failed");
    }

    // Upload cover image if provided
    const coverImage = coverImagelocalPath
        ? await uploadOnClodinary(coverImagelocalPath)
        : null;

    if (coverImagelocalPath && !coverImage?.url) {
        throw new apiError(500, "Cover image upload failed");
    }

    // Create user
    const user = await User.create({
        fullName,
        avatar: avatar.url,
        coverImage: coverImage?.url || "",
        email,
        password,
        username: username.toLowerCase()
    });

    // Remove sensitive fields
    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    );

    if (!createdUser) {
        throw new apiError(500, "Something went wrong while registering user");
    }

    // Send response
    return res.status(201).json(
        new apiResponse(
            201,
            createdUser,
            "User registered successfully"
        )
    );
});

const loginUser = asyncHandler(async (req, res) => {
        //get user details req body -> data
        const {email, username, password} = req.body

        //find user
        if(!username || !email){
            throw new apiError(401, "Enter your Email or Username")
        }

        //verify user details username or email
        User.findOne({email})
        //verify password
        //genrate access and refresh token and send it to user in cookies
        //if everything is good then login
        //otherwise send message that account is not exist
})

export { registerUser,
    loginUser,
 };