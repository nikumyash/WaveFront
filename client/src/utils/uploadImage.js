import axios from "axios";
import { customAxios } from "./axios";

const resolveUrl = (url) => {
    if (!url) return null;
    if (/^https?:\/\//i.test(url)) return url;
    const base = (customAxios.defaults.baseURL || "").replace(/\/$/, "");
    return `${base}${url.startsWith("/") ? url : `/${url}`}`;
};

export const uploadImage = async (img) => {
    try {
        const contentType = img?.type || "image/jpeg";
        const res = await customAxios.get("/uploadImage", {
            params: { contentType },
        });
        const rawUploadUrl = res?.data?.uploadUrl;
        const rawFileUrl = res?.data?.fileUrl || rawUploadUrl?.split("?")[0];

        if (!rawUploadUrl) return null;

        const isLocalUpload = rawUploadUrl.includes("/uploadImage/local/");
        const uploadUrl = isLocalUpload ? rawUploadUrl : resolveUrl(rawUploadUrl);
        const fileUrl = resolveUrl(rawFileUrl);

        if (isLocalUpload) {
            await customAxios.put(uploadUrl, img, {
                headers: {
                    "Content-Type": contentType,
                },
            });
        } else {
            await axios.put(uploadUrl, img, {
                headers: {
                    "Content-Type": contentType,
                },
            });
        }

        return fileUrl;
    } catch (e) {
        console.log(e);
        return null;
    }
};

export const uploadImageS3 = uploadImage;
