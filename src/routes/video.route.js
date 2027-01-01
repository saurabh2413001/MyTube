import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import * as video from "../controllers/video.controller.js";

const router = Router();
router.use(verifyJWT);

router.route("/")
    .get(video.getAllVideos)
    .post(upload.fields([{ name: "videoFile", maxCount: 1 }, { name: "thumbnail", maxCount: 1 }]), video.publishVideo);
router.route("/:videoId")
    .get(video.getVideo)
    .patch(upload.single("thumbnail"), video.updateVideo)
    .delete(video.deleteVideo);
router.patch("/:videoId/publish", video.togglePublish);

export default router;