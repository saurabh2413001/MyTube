import fs from "fs";

export const errorHandler = (err, req, res, next) => {
    // remove temporary uploads left behind by a failed request
    const files = [req.file, ...Object.values(req.files || {}).flat()];
    files.forEach((file) => file?.path && fs.rm(file.path, { force: true }, () => {}));

    let status = err.statuscode || err.status || 500;
    if (err.name === "MulterError" || err.name === "ValidationError" || err.name === "CastError") status = 400;
    if (err.code === 11000) status = 409;
    if (status >= 500) console.error(err);

    res.status(status).json({
        success: false,
        message: status >= 500 ? "Something went wrong" : err.message
    });
};