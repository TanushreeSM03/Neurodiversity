import multer from "multer";
import CloudinaryStorage from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";

const storage = CloudinaryStorage({
    cloudinary,
    params: {
        folder: "webapp_uploads",
        allowed_formats: ["jpg", "png", "jpeg", "mp4", "json"],
    },
});

export const upload = multer({ storage });
