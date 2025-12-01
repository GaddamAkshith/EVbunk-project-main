import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const uploadAllToCloud = async (images, id) => {
  try {
    const uploadedUrls = await Promise.all(
      images.map((base64) =>
        cloudinary.uploader
          .upload(base64, {
            folder: `stations/${id}`,
            format: "jpg",
          })
          .then((res) => res.secure_url)
      )
    );
    return uploadedUrls;
  } catch (error) {
    console.log("====================================");
    console.log("error in image upload", error);
    console.log("====================================");
  }
};
export const deleteImage = async (images, id) => {
  try {
    await Promise.all(images.map((id) => cloudinary.uploader.destroy(id)));
  } catch (error) {
    console.log("====================================");
    console.log("error in image delete", error);
    console.log("====================================");
  }
};

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "stations",
    allowed_formats: ["jpg", "png", "jpeg"],
    transformation: [{ width: 1200, height: 1200, crop: "limit" }],
  },
});

export { storage, cloudinary };
