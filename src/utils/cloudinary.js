import {v2 as cloudinary} from 'cloudinary';
import fs from 'fs';

    
    cloudinary.config({ 
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
        api_key: process.env.CLOUDINARY_API_KEY, 
        api_secret: process.env.CLOUDINARY_API_SECRET 
    });
    
 const uploadOnClodinary = async (localFilePath) => {
    try {
        if(!localFilePath) return;
        cloudinary.uploader.upload(localFilePath,{
            resource_type: auto
        });
        console.log('file is uploaded on clodinary',response.url);
        return response;
    } catch (error) {
        fs.unlinkSync(localFilePath)
        //it remove locally save filed
        return null;
    }
 }

 export {uploadOnClodinary}