const localStorage = require("./local.storage");
const s3Storage = require("./s3.storage");

const getStorageProvider = () => {
    const provider = (process.env.STORAGE_PROVIDER || "local").toLowerCase();
    if (provider === "s3") {
        return s3Storage;
    }
    return localStorage;
};

const getUploadTarget = async (options) => {
    const provider = getStorageProvider();
    return provider.getUploadTarget(options);
};

module.exports = {
    getStorageProvider,
    getUploadTarget,
    saveLocalFile: localStorage.saveLocalFile,
    UPLOADS_DIR: localStorage.UPLOADS_DIR,
};
