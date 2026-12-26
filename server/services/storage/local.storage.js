const fs = require("fs");
const path = require("path");
const { nanoid } = require("nanoid");

const UPLOADS_DIR = path.join(__dirname, "..", "..", "uploads");

const ensureUploadsDir = () => {
    if (!fs.existsSync(UPLOADS_DIR)) {
        fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
};

const getExtension = (contentType = "") => {
    if (contentType.includes("png")) return "png";
    if (contentType.includes("webp")) return "webp";
    if (contentType.includes("gif")) return "gif";
    return "jpeg";
};

const getUploadTarget = async ({ contentType }) => {
    ensureUploadsDir();
    const ext = getExtension(contentType);
    const filename = `${nanoid(8)}-${Date.now()}.${ext}`;
    return {
        uploadUrl: `/uploadImage/local/${filename}`,
        fileUrl: `/uploads/${filename}`,
    };
};

const saveLocalFile = (filename, req) => {
    ensureUploadsDir();
    const safeName = path.basename(filename);
    const filePath = path.join(UPLOADS_DIR, safeName);

    return new Promise((resolve, reject) => {
        const writeStream = fs.createWriteStream(filePath);
        req.pipe(writeStream);
        writeStream.on("finish", () => resolve(safeName));
        writeStream.on("error", (err) => reject(err));
        req.on("error", (err) => reject(err));
    });
};

module.exports = {
    UPLOADS_DIR,
    getUploadTarget,
    saveLocalFile,
};
