import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import * as playlist from "../controllers/playlist.controller.js";

const router = Router();
router.use(verifyJWT);

router.route("/").get(playlist.getMyPlaylists).post(playlist.createPlaylist);
router.route("/:playlistId").get(playlist.getPlaylist).delete(playlist.deletePlaylist);
router.route("/:playlistId/videos/:videoId")
    .post(playlist.addToPlaylist)
    .delete(playlist.removeFromPlaylist);

export default router;