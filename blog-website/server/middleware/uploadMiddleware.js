const multer = require("multer");

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        const err = new Error("Only image files are allowed");
        err.isUploadError = true;
        cb(err, false);
    }
};

// Files are kept in memory (as a Buffer on req.file.buffer) instead of being
// written to disk, since they're uploaded straight to Cloudinary from there.
const storage = multer.memoryStorage();

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 },
});

// Wraps multer so its errors become JSON 400 responses instead of
// falling through to Express's default HTML error page.
const uploadImage = (req, res, next) => {
    upload.single("image")(req, res, (err) => {
        if (!err) return next();

        if (err instanceof multer.MulterError) {
            const message = err.code === "LIMIT_FILE_SIZE"
                ? "Image must be 5 MB or smaller"
                : err.message;
            return res.status(400).json({ message });
        }

        if (err.isUploadError) {
            return res.status(400).json({ message: err.message });
        }

        next(err);
    });
};

module.exports = { uploadImage };