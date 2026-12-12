const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Define where uploaded product images will be stored
const uploadDirectory = path.join(
__dirname,
'../public/uploads/products'
);

// Create the upload directory if it doesn't exist
fs.mkdirSync(uploadDirectory, { recursive: true });

// Configure image storage
const storage = multer.diskStorage({

destination: (req, file, cb) => {
    cb(null, uploadDirectory);
},

filename: (req, file, cb) => {
    const uniqueName =
        Date.now() + '-' +
        Math.round(Math.random() * 1E9);

    const extension = path.extname(file.originalname).toLowerCase();

    cb(null, uniqueName + extension);
}

});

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
const upload = multer({

storage: storage,

fileFilter: fileFilter,

limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5
}

});

module.exports = upload;