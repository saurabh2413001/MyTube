import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
})) 

app.use(express.json({limit: '20kb'}))
app.use(express.urlencoded({extended: true, limit: "16kb"}))
app.use(express.static('public'))
app.use(cookieParser())


//routes
import userRouter from './routes/user.route.js'
import videoRouter from './routes/video.route.js'
import socialRouter from './routes/social.route.js'
import playlistRouter from './routes/playlist.route.js'
import { errorHandler } from './middlewares/error.middleware.js'

//routes declaration
app.use("/api/v1/user",userRouter)
app.use("/api/v1/videos",videoRouter)
app.use("/api/v1/playlists",playlistRouter)
app.use("/api/v1",socialRouter)

// must stay after all routes
app.use(errorHandler)

export {app}