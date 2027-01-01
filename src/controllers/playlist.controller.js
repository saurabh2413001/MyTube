import { Playlist } from "../models/playlist.model.js";
import { Video } from "../models/video.modal.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apiResponse } from "../utils/apiResponse.js";
import { findOrFail, findVisibleVideo, assertOwner } from "../utils/helpers.js";

const send = (res, data, message, code = 200) =>
    res.status(code).json(new apiResponse(code, data, message));

const ownPlaylist = async (req) => {
    const playlist = await findOrFail(Playlist, req.params.playlistId, "Playlist");
    assertOwner(playlist, req.user);
    return playlist;
};

export const createPlaylist = asyncHandler(async (req, res) => {
    const { name, description } = req.body || {};
    const playlist = await Playlist.create({ name, description, owner: req.user._id });
    send(res, playlist, "Playlist created", 201);
});

export const getMyPlaylists = asyncHandler(async (req, res) => {
    send(res, await Playlist.find({ owner: req.user._id }), "Playlists fetched");
});

export const getPlaylist = asyncHandler(async (req, res) => {
    const playlist = await ownPlaylist(req);
    await playlist.populate({
        path: "videos",
        match: { $or: [{ isPublish: true }, { owner: req.user._id }] }
    });
    send(res, playlist, "Playlist fetched");
});

export const addToPlaylist = asyncHandler(async (req, res) => {
    const playlist = await ownPlaylist(req);
    const video = await findVisibleVideo(Video, req.params.videoId, req.user);
    playlist.videos.addToSet(video._id);
    await playlist.save();
    send(res, playlist, "Video added");
});

export const removeFromPlaylist = asyncHandler(async (req, res) => {
    const playlist = await ownPlaylist(req);
    const video = await findOrFail(Video, req.params.videoId, "Video");
    playlist.videos.pull(video._id);
    await playlist.save();
    send(res, playlist, "Video removed");
});

export const deletePlaylist = asyncHandler(async (req, res) => {
    const playlist = await ownPlaylist(req);
    await playlist.deleteOne();
    send(res, {}, "Playlist deleted");
});