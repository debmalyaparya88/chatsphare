import express from "express";
import multer from "multer";

import cloudinary from "../config/cloudinary.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_FILES = 5;

const allowedMimeTypes = {
  image: [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif"
  ],

  video: [
    "video/mp4",
    "video/webm",
    "video/quicktime"
  ],

  audio: [
    "audio/mpeg",
    "audio/mp3",
    "audio/wav",
    "audio/ogg",
    "audio/webm"
  ],

  document: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "text/plain",
    "text/csv"
  ]
};

const getFileType = (mimeType) => {
  for (const [type, mimeTypes] of Object.entries(allowedMimeTypes)) {
    if (mimeTypes.includes(mimeType)) {
      return type;
    }
  }

  return null;
};

const storage = multer.memoryStorage();

const upload = multer({
  storage,

  limits: {
    fileSize: MAX_FILE_SIZE,
    files: MAX_FILES
  },

  fileFilter: (req, file, callback) => {
    const type = getFileType(file.mimetype);

    if (!type) {
      return callback(
        new Error("Unsupported file format")
      );
    }

    callback(null, true);
  }
});

const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const type = getFileType(file.mimetype);

    const resourceType =
      type === "image"
        ? "image"
        : type === "document"
          ? "raw"
          : "video";

    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "chatsphere",
        resource_type: resourceType
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve({
          url: result.secure_url,
          fileName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
          publicId: result.public_id,
          resourceType
        });
      }
    );

    stream.end(file.buffer);
  });
};

router.post(
  "/",
  authMiddleware,
  (req, res, next) => {
    upload.array("files", MAX_FILES)(req, res, (error) => {
      if (error) {
        return res.status(400).json({
          message: error.message
        });
      }

      next();
    });
  },
  async (req, res) => {
    const uploadedFiles = [];

    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          message: "Please select at least one file"
        });
      }

      const fileTypes = req.files.map((file) =>
        getFileType(file.mimetype)
      );

      const uniqueTypes = [...new Set(fileTypes)];

      if (uniqueTypes.length !== 1) {
        return res.status(400).json({
          message: "Please upload files of the same type together"
        });
      }

      for (const file of req.files) {
        const uploaded = await uploadToCloudinary(file);
        uploadedFiles.push(uploaded);
      }

      const attachments = uploadedFiles.map((file) => ({
        url: file.url,
        fileName: file.fileName,
        mimeType: file.mimeType,
        size: file.size
      }));

      return res.status(201).json({
        message: "Files uploaded successfully",
        type: uniqueTypes[0],
        attachments
      });

    } catch (error) {
      console.error("File upload failed:", error);

      // Remove files already uploaded if a later upload fails.
      await Promise.allSettled(
        uploadedFiles.map((file) =>
          cloudinary.uploader.destroy(file.publicId, {
            resource_type: file.resourceType
          })
        )
      );

      return res.status(500).json({
        message: "File upload failed"
      });
    }
  }
);

export default router;