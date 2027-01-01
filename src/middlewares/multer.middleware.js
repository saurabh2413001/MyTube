import multer from "multer";
import { apiError } from "../utils/apiError.js";

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, "./public/temp"),
    filename: (req, file, cb) => {
        const safeName = file.originalname.replace(/[^\w.-]/g, "_");
        cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}-${safeName}`);
    }
});

const fileFilter = (req, file, cb) => {
    const expected = file.fieldname === "videoFile" ? "video/" : "image/";
    if (file.mimetype.startsWith(expected)) return cb(null, true);
    cb(new apiError(400, `${file.fieldname} must be of type ${expected}*`));
};

export const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 100 * 1024 * 1024 }
});