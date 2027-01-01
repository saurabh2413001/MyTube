import { Video } from "../models/video.modal.js";
import { User } from "../models/user.model.js";
import { Like } from "../models/like.model.js";
import { Comment } from "../models/comment.model.js";
import { Playlist } from "../models/playlist.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apiError } from "../utils/apiError.js";
import { apiResponse } from "../utils/apiResponse.js";
import { uploadOnClodinary, deleteFromCloudinary } from "../utils/cloudinary.js";
import { findOrFail, findVisibleVideo, assertOwner, pageOptions } from "../utils/helpers.js";

const send = (res, data, message, code = 200) =>
    res.status(code).json(new apiResponse(code, data, message));

export const publishVideo = asyncHandler(async (req, res) => {
    const { title, description } = req.body || {};
    const videoPath = req.files?.videoFile?.[0]?.path;
    const thumbPath = req.files?.thumbnail?.[0]?.path;
    if (!title?.trim() || !description?.trim() || !videoPath || !thumbPath) {
        throw new apiError(400, "title, description, videoFile and thumbnail are required");
    }

    const videoFile = await uploadOnClodinary(videoPath);
    if (!videoFile) throw new apiError(500, "Video upload failed");
    const thumbnail = await uploadOnClodinary(thumbPath);
    if (!thumbnail) {
        await deleteFromCloudinary(videoFile.secure_url, "video");
        throw new apiError(500, "Thumbnail upload failed");
    }

    const video = await Video.create({
        title, description,
        videoFile: videoFile.secure_url,
        thubnail: thumbnail.secure_url,
        duration: videoFile.duration || 0,
        owner: req.user._id
    });
    send(res, video, "Video published", 201);
});

export const getAllVideos = asyncHandler(async (req, res) => {
    const filter = { isPublish: true };
    if (req.query.query) {
        const text = String(req.query.query).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.title = { $regex: text, $options: "i" };
    }
    const sort = req.query.sortBy === "views" ? { views: -1 } : { createdAt: -1 };
    const result = await Video.aggregatePaginate(
        Video.aggregate([{ $match: filter }, { $sort: sort }]),
        pageOptions(req.query)
    );
    await Video.populate(result.docs, { path: "owner", select: "username fullName avatar" });
    send(res, result, "Videos fetched");
});

// also counts a view and saves the video to watch history
export const getVideo = asyncHandler(async (req, res) => {
    const video = await findVisibleVideo(Video, req.params.videoId, req.user);
    await Video.updateOne({ _id: video._id }, { $inc: { views: 1 } });
    await User.updateOne({ _id: req.user._id }, { $pull: { watchHistory: video._id } });
    await User.updateOne(
        { _id: req.user._id },
        { $push: { watchHistory: { $each: [video._id], $position: 0, $slice: 100 } } }
    );
    video.views += 1;
    await video.populate("owner", "username fullName avatar");
    const likes = await Like.countDocuments({ video: video._id });
    send(res, { ...video.toObject(), likes }, "Video fetched");
});

export const updateVideo = asyncHandler(async (req, res) => {
    const video = await findOrFail(Video, req.params.videoId, "Video");
    assertOwner(video, req.user);

    const { title, description } = req.body || {};
    if (title?.trim()) video.title = title;
    if (description?.trim()) video.description = description;

    const oldThumbnail = video.thubnail;
    if (req.file) {
        const thumbnail = await uploadOnClodinary(req.file.path);
        if (!thumbnail) throw new apiError(500, "Thumbnail upload failed");
        video.thubnail = thumbnail.secure_url;
    }
    await video.save();
    if (req.file) await deleteFromCloudinary(oldThumbnail);
    send(res, video, "Video updated");
});

export const togglePublish = asyncHandler(async (req, res) => {
    const video = await findOrFail(Video, req.params.videoId, "Video");
    assertOwner(video, req.user);
    video.isPublish = !video.isPublish;
    await video.save();
    send(res, video, "Publish status changed");
});

export const deleteVideo = asyncHandler(async (req, res) => {
    const video = await findOrFail(Video, req.params.videoId, "Video");
    assertOwner(video, req.user);
    await video.deleteOne();
    await Promise.all([
        Like.deleteMany({ video: video._id }),
        Comment.deleteMany({ video: video._id }),
        Playlist.updateMany({}, { $pull: { videos: video._id } }),
        User.updateMany({}, { $pull: { watchHistory: video._id } }),
        deleteFromCloudinary(video.videoFile, "video"),
        deleteFromCloudinary(video.thubnail)
    ]);
    send(res, {}, "Video deleted");
});