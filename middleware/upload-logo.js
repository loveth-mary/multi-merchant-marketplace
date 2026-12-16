const multer = require('multer');

// Temporarily store the image in memory
const storage = multer.memoryStorage();

// Accept image files only
const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp'
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only JPEG, PNG and WEBP images are allowed.'));
    }
};

// Configure Multer
const uploadLogo = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 2 * 1024 * 1024,
        files: 1
    }
});

module.exports = uploadLogo;