import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { DB_NAME } from './constants.js';
import  connectDB from './db/index.js';
import { app } from './app.js';

dotenv.config({
    path: "./.env"
})

connectDB()
.then(() => {
    app.listen(process.env.PORT || 8000, () => {
        console.log(`DB is listen on port ${process.env.PORT}`);
    })
})
.catch(() => {
    console.log("DataBase Error");
})

// ( async () => {

// try{
//     await mongoose.connect(`process.env.${MONGODB_URI}/{DB_NAME}`);
//     app.on("error: ",(error) => {
//         console.log("Error: ",error);
//     })

//     app.listen(process.env.PORT, ()=>{
//         console.log(`App is listen on PORT ${process.env.PORT}`);
//     })
// }
// catch(error){
//     console.error("Error : ",error);
//     throw error;
// }

// })();



