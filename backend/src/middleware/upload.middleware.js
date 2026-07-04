const multer = require('multer');

const path = require('path');

const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        let folder = 'uploads';

        if (req.baseUrl.includes('near-miss')) {
            folder = 'uploads/near-miss';
        }

        if (req.baseUrl.includes('audits')) {
            folder = 'uploads/audits';
        }

        if (req.baseUrl.includes('findings')) {
            folder = 'uploads/findings';
        }

        if (req.baseUrl.includes('capa')) {
            folder = 'uploads/capa';
        }

        cb(null, folder);
    },

    filename: (req, file, cb) => {

        const uniqueName =
            Date.now() +
            '-' +
            Math.round(Math.random() * 1E9);

        cb(
            null,
            uniqueName +
            path.extname(file.originalname)
        );
    }
});

const upload = multer({

    storage,

    limits: {
        fileSize: 10 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {

        const allowed = [

    '.jpg',
    '.jpeg',
    '.png',
    '.webp',
    '.jfif',

    '.pdf',

    '.doc',
    '.docx',

    '.xls',
    '.xlsx',
    '.csv',

    '.txt'
];

        const ext = path.extname(file.originalname);

        if (!allowed.includes(ext.toLowerCase())) {

            return cb(
                new Error('Invalid file type')
            );
        }

        cb(null, true);
    }
});

module.exports = upload;