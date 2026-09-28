const cloudinary = require("cloudinary").v2;

exports.uploadImageToCloudinary = async (file, folder, height, quality) => {
    try {
       const options = { 
            folder: folder, 
            resource_type: "auto", 
        }; 
        if (height) { 
            options.height = height; 
        } 
        if (quality) { 
            options.quality = quality; 
        } 

        const response = await cloudinary.uploader.upload(file, options); 
        return response;
    } catch (error) {
        console.error("Error while uploading Image To Cloudinary at imageUploader: ", error);
        throw error;
    }
}