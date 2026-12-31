import { asyncHandler } from '../utils/asyncHandler.js';
import { apiError } from '../utils/apiError.js';
import { uploadOnClodinary } from '../utils/cloudinary.js';
import { apiResponse } from '../utils/apiResponse.js';
import { User } from '../models/user.model.js';
import jwt from 'jsonwebtoken';

//genrate access and refresh token and send it to user in cookies
        const generateAccessAndRefreshToken = async (userId)=>{
            try {
                const user = await User.findById(userId);
                const accessToken = user.generateAccessToken();
                const refreshToken = user.generateRefreshToken();
                user.refreshToken = refreshToken;
                await user.save({validateBeforeSave : false});
                return {accessToken, refreshToken};
            } catch (error) {
                console.log("ACTUAL ERROR:", error);
                throw new apiError(500, "Something went wrong");
            }
        }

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
        if(!username && !email){
            throw new apiError(401, "Enter your Email or Username")
        }

        //verify user details username or email
        const user = await User.findOne({
            $or: [{username}, {email}]
        })
        if(!user){
            throw new apiError(404,"User does not exist");
        }

        //verify password
        const isPasswordValid = await user.isPasswordCorrect(password);
        if(!isPasswordValid){
            throw new apiError(401,"password is not correct");
        }

        //genrate access and refresh token and send it to user in cookies
        const {accessToken, refreshToken} = await generateAccessAndRefreshToken(user._id);
        const loggedinUser = await User.findById(user._id).
        select("-password -refreshToken")

        //if everything is good then login
        //otherwise send message that account is not exist
        const options = {
            httpOnly: true,
            secure: true
        }

        return res
        .status(200)
        .cookie("accessToken",accessToken,options)
        .cookie("refreshToken",refreshToken,options)
        .json(
            new apiResponse(200,{
                user: loggedinUser,accessToken,refreshToken,
                },
                "User logged in successfully"
            )            
        )
});

const logoutUser = asyncHandler(async (req, res) => {
    //delete cookies
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset: {
                refreshToken: undefined
            }
        },
        {
            new: true
        }
    )

    const options = {
        httpOnly: true,
        secure: true
    }

    // delete accessToken and refreshToken
    return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(
        new apiResponse(
            200,
            {},
            "User loggedout successfully"
        )
    )

})

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken
    if(!incomingRefreshToken){
        throw new apiError(401, "Unauthorize request")
    }

    try {
        const decodedToken = jwt.verify(incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        )
    
        const user = await User.findById(decodedToken?._id);
        if(!user){
            throw new apiError(400, "Invalid refresh Token");
        }
    
        if(incomingRefreshToken !== user?.refreshToken){
            throw new apiError(401, "refresh Token is Expired or used");
        }
    
        const options = {
            httpOnly: true,
            secure: true
        }
    
        const {accessToken, refreshToken: newRefreshToken} = await generateAccessAndRefreshToken(user._id)
    
        return res
        .status(200)
        .cookie("refreshToken",newRefreshToken,options)
        .cookie("accessToken", accessToken, options)
        .json(
            new apiResponse(200,
                {accessToken,
                refreshToken: newRefreshToken},
                "AccessToken Refreshed"
            )
        )
    } catch (error) {
        throw new apiError(401, error?.message || "Invalid refresh Token")
    }

})

const changeCurrentPassword = asyncHandler(async (req, res) => {
        const {oldPassword, newPassword, confirmPassword} = req.body
        const user = await User.findById(req.user?._id)

        if(newPassword !== confirmPassword){
            throw new apiError(403, "New password or confirm password are not same")
        }

        if(!user){
            throw new apiError(402, "Page not found first login to your account")
        }

        const isPasswordCorrect = await user.isPasswordCorrect(oldPassword);

        if(!isPasswordCorrect){
            throw new apiError(401, "Invalid Old Password")
        }

        user.password = newPassword
        await user.save({validateBeforeSave: false})

        return res
        .status(200)
        .json(new apiResponse(200, {}, "Password is changed"))

})

const getCurrentUser = asyncHandler(async (req, res) => {
        return res.
        status(200)
        .json(new apiResponse(200, req.user, "Current user fetched"))
})

const updateAccountDetails = asyncHandler(async (req, res) => {
    const {fullName, email} = req.body

    if(!fullName && !email){
        throw new apiError(401, "All fields are required")
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set: {fullName,
                email: email
            }
        },
        {new: true}
    ).select("-password -refreshToken")

    return res
    .status(200)
    .json(
        new apiResponse(
            200,
            user,
            "Account details are updated"
        )
    )
})

const updateAvatar = asyncHandler(async (req, res) => {
    const avatarLocalpath = req.file?.path

    if(!avatarLocalpath){
        throw new apiError(400, "Avatar file is missing")
    }

    const avatar = await uploadOnClodinary(avatarLocalpath)

    if(!avatar.url){
        throw new apiError(400, "Avatar file is missing")
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set: {
                avatar: avatar.url
            }
        },
        {new: true}
    ).select("-password -refreshToken")

    return res
    .status(200)
    .json(
        new apiResponse(
            200,
            user,
            "Avatar is updated"
        )
    )
})

const updatCoverImage = asyncHandler(async (req, res) => {
    const coverImageLocalPath = req.file?.path

    if(!coverImageLocalPath){
        throw new apiError(400, "Cover Image is missing")
    }

    const coverImage = await uploadOnClodinary(coverImageLocalPath)

    if(!coverImage?.url){
        throw new apiError(400, "Cover Image is required")
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set: {
                coverImage: coverImage.url
            },
        },
        {new: true}
    ).select("-password -refreshToken")
    
    return res
    .status(200)
    .json(
        new apiResponse(
            200,
            user,
            "coverImage updated Successfully"
        )
    )

})

const getUserChannelProfile = asyncHandler(async (req, res) => {
        const {username} = req.params

        if(!username){
            throw new apiError(401, "Username is missing")
        }

        // User.find({username})
        //aggregate pipeline
        const channel = await User.aggregate([
            {
                $match: {
                    username: username.trim().toLowerCase()
                }
            },
            {
                $lookup: {
                    from: "subscriptions",
                    localField: "_id",
                    foreignField: "subscribers"
                }
            },
            {
                $lookup: {
                    from: "subcriptions",
                    localField: "_id",
                    foreignField: "subscribedTo"
                }
            },
            {
                $addFields: {
                    subscribersCount: {
                        $size: "$subscribers"
                    },
                    channelSubscribedToCount: {
                        $size: "$subscribedTo"
                    },
                    isSubscribed: {
                        $cond: {
                            if: {$in: [req.user?._id,"subscribers,subscriber"]},
                            then: true,
                            else: false
                        }
                    }
                }
            },
            {
                $project: {
                    fullName: 1,
                    email: 1,
                    subscriberCount: 1,
                    channelSubscribedToCount: 1,
                    username: 1,
                    isSubscribed: 1,
                    avatar: 1,
                    coverImage: 1,

                }
            }
        ])

    if(!channel?.length){
        throw new apiError(400, "Channel is not exist")
    }

    return res
    .status(200)
    .json(
        new apiResponse(
            200,
            channel[0],
            "Channel fetch successfully"
        )
    )
})

const getWatchHistory = asyncHandler(async (req, res) => {
    const user = await User.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(req.user._id)
            }
        },
        {
            $lookup: {
                from: 'videos',
                localField: getWatchHistory,
                foreignField: "_id",
                as: "watchHistory",
                pipeline: [
                    {
                        $lookup: {
                            from: "users",
                            localField: "owner",
                            foreignField: "_id",
                            as: "owner",
                            pipeline: [
                                {
                                    $project: {
                                        username: 1,
                                        email: 1,
                                        avatar: 1
                                    }
                                }
                            ]
                        }
                    },
                    {
                        $addFields: {
                            owner: {
                                $first: "$owner"
                            }
                        }
                    }
                ]
            }
        },

    ])

    return res
    .status(200)
    .json(
        new apiResponse(200,user[0].watchHistory, "WatchHistory fetch successfully")
    )
})

export { registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    changeCurrentPassword,
    getCurrentUser,
    updateAccountDetails,
    updateAvatar,
    updatCoverImage,
    getUserChannelProfile,
    getWatchHistory,
    
 };