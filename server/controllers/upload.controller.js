const { getUploadTarget, saveLocalFile } = require("../services/storage/storage.service");

const requestUploadUrl = async (req, res) => {
    try {
        const contentType = req.query.contentType || "image/jpeg";
        const baseUrl = `${req.protocol}://${req.get("host")}`;
        const { uploadUrl, fileUrl } = await getUploadTarget({ contentType, baseUrl });
        return res.status(200).json({ uploadUrl, fileUrl });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: "Something went wrong" });
    }
};

const handleLocalUpload = async (req, res) => {
    try {
        const { filename } = req.params;
        if (!filename) {
            return res.status(400).json({ error: "Filename is required" });
        }
        await saveLocalFile(filename, req);
        return res.status(200).json({ status: "Uploaded" });
    } catch (e) {
        console.log(e);
        return res.status(500).json({ error: "Something went wrong" });
    }
};

module.exports = { requestUploadUrl, handleLocalUpload };
