import { Video } from "../models/video.modal.js";
import { User } from "../models/user.model.js";
import { Subscription } from "../models/subscription.model.js";
import { Like } from "../models/like.model.js";
import { Comment } from "../models/comment.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apiError } from "../utils/apiError.js";
import { apiResponse } from "../utils/apiResponse.js";
import { findOrFail, findVisibleVideo, assertOwner, pageOptions } from "../utils/helpers.js";

const send = (res, data, message, code = 200) =>
    res.status(code).json(new apiResponse(code, data, message));
const publicUser = "username fullName avatar";

export const toggleSubscription = asyncHandler(async (req, res) => {
    const channel = await findOrFail(User, req.params.channelId, "Channel");
    if (channel._id.equals(req.user._id)) throw new apiError(400, "You cannot subscribe to yourself");
    const filter = { channel: channel._id, subscriber: req.user._id };
    const { deletedCount } = await Subscription.deleteMany(filter);
    if (!deletedCount) await Subscription.create(filter);
    send(res, { subscribed: !deletedCount }, "Subscription updated");
});

export const getSubscribers = asyncHandler(async (req, res) => {
    const channel = await findOrFail(User, req.params.channelId, "Channel");
    const list = await Subscription.find({ channel: channel._id }).populate("subscriber", publicUser);
    send(res, list.map((item) => item.subscriber), "Subscribers fetched");
});

export const getSubscriptions = asyncHandler(async (req, res) => {
    const list = await Subscription.find({ subscriber: req.user._id }).populate("channel", publicUser);
    send(res, list.map((item) => item.channel), "Subscriptions fetched");
});

export const toggleLike = asyncHandler(async (req, res) => {
    const video = await findVisibleVideo(Video, req.params.videoId, req.user);
    const filter = { video: video._id, likedBy: req.user._id };
    const { deletedCount } = await Like.deleteOne(filter);
    if (!deletedCount) await Like.create(filter);
    send(res, { liked: !deletedCount }, "Like updated");
});

export const getComments = asyncHandler(async (req, res) => {
    const video = await findVisibleVideo(Video, req.params.videoId, req.user);
    const { page, limit } = pageOptions(req.query);
    const comments = await Comment.find({ video: video._id })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("owner", publicUser);
    send(res, comments, "Comments fetched");
});

export const addComment = asyncHandler(async (req, res) => {
    const video = await findVisibleVideo(Video, req.params.videoId, req.user);
    const comment = await Comment.create({
        content: req.body?.content, video: video._id, owner: req.user._id
    });
    send(res, comment, "Comment added", 201);
});

export const updateComment = asyncHandler(async (req, res) => {
    const comment = await findOrFail(Comment, req.params.commentId, "Comment");
    assertOwner(comment, req.user);
    comment.content = req.body?.content;
    await comment.save();
    send(res, comment, "Comment updated");
});

export const deleteComment = asyncHandler(async (req, res) => {
    const comment = await findOrFail(Comment, req.params.commentId, "Comment");
    assertOwner(comment, req.user);
    await comment.deleteOne();
    send(res, {}, "Comment deleted");
});