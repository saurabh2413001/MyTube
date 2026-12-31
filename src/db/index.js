import dns from "node:dns";

dns.setServers(["1.1.1.1", "8.8.8.8"]);
import mongoose from 'mongoose';
import {DB_NAME} from '../constants.js';

const connectDB = async () => {
    try {
        const data = await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
        console.log(`\n MongoDB is connected !! DB Host at ${data.connection.host}`);
    } catch (error) {
        console.log("Error: ", error);
        process.exit(1);
    }
}

export default connectDB;