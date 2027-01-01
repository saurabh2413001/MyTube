import {v2 as cloudinary} from 'cloudinary';
import fs from 'fs';

    
    cloudinary.config({ 
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
        api_key: process.env.CLOUDINARY_API_KEY, 
        api_secret: process.env.CLOUDINARY_API_SECRET 
    });
    
 const uploadOnClodinary = async (localFilePath) => {
    if (!localFilePath) return null;

    try {
        console.log("Uploading to Cloudinary:", localFilePath);

        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto"
        });

        console.log("Cloudinary Response:", response);

        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }

        return response;

    } catch (error) {
        console.error("ACTUAL CLOUDINARY ERROR:", error);

        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }

        return null;
    }
};

 export {uploadOnClodinary}

export const deleteFromCloudinary = async (url, resourceType = "image") => {
    const publicId = url?.match(/\/upload\/(?:v\d+\/)?(.+)\.\w+$/)?.[1];
    if (!publicId) return;
    try {
        await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    } catch (error) {
        console.error("Cloudinary delete failed:", error.message);
    }
};