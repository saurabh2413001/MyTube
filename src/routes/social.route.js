import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import * as social from "../controllers/social.controller.js";

const router = Router();
router.use(verifyJWT);

router.get("/subscriptions", social.getSubscriptions);
router.post("/subscriptions/:channelId", social.toggleSubscription);
router.get("/subscriptions/:channelId/subscribers", social.getSubscribers);
router.post("/likes/:videoId", social.toggleLike);
router.route("/videos/:videoId/comments").get(social.getComments).post(social.addComment);
router.route("/comments/:commentId").patch(social.updateComment).delete(social.deleteComment);

export default router;