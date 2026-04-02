import multer from "multer";

const storage = multer.memoryStorage(); // store in memory (for cloudinary)

export const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
});