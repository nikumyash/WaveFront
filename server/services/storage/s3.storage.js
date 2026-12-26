const { nanoid } = require("nanoid");
const { s3 } = require("../../config/awsconfig");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { PutObjectCommand } = require("@aws-sdk/client-s3");

const getUploadTarget = async ({ contentType = "image/jpeg" }) => {
    const ext = contentType.includes("png")
        ? "png"
        : contentType.includes("webp")
        ? "webp"
        : contentType.includes("gif")
        ? "gif"
        : "jpeg";
    const imgName = `${nanoid(8)}-${Date.now()}.${ext}`;
    const command = new PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET || "wavefront-blog",
        Key: imgName,
        ContentType: contentType,
    });
    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 15 * 60 });
    return {
        uploadUrl,
        fileUrl: uploadUrl.split("?")[0],
    };
};

module.exports = { getUploadTarget };
