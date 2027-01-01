import { isValidObjectId } from "mongoose";
import { apiError } from "./apiError.js";

export const findOrFail = async (Model, id, name) => {
    if (!isValidObjectId(id)) throw new apiError(400, `Invalid ${name} id`);
    const doc = await Model.findById(id);
    if (!doc) throw new apiError(404, `${name} not found`);
    return doc;
};

export const assertOwner = (doc, user) => {
    if (!doc.owner?.equals(user._id)) throw new apiError(403, "You are not the owner");
};

// unpublished videos are visible only to their owner
export const findVisibleVideo = async (Video, id, user) => {
    const video = await findOrFail(Video, id, "Video");
    if (!video.isPublish && !video.owner?.equals(user._id)) {
        throw new apiError(404, "Video not found");
    }
    return video;
};

export const pageOptions = (query) => ({
    page: Math.max(parseInt(query.page) || 1, 1),
    limit: Math.min(Math.max(parseInt(query.limit) || 10, 1), 50)
});