import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import notify from "react-hot-toast";
import { removePreviewImage, setPreviewImage } from "../slice/editorSlice";
import { uploadImage } from "../utils/uploadImage";

const PreviewImageSelect = () => {
    const editorState = useSelector((state) => state.editor);
    const dispatch = useDispatch();
    const fileInputRef = useRef(null);
    const [uploading, setUploading] = useState(false);

    const handleFileUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        const url = await uploadImage(file);
        setUploading(false);
        e.target.value = "";
        if (url) {
            dispatch(setPreviewImage(url));
            notify("Cover image uploaded");
        } else {
            notify("Could not upload cover image");
        }
    };

    return (
        <div className="w-full">
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
            />
            <div className={`bg-[#f9f9f9] border border-dashed border-gray-300 rounded-md group h-[260px] w-full relative flex ${!editorState.previewImage && editorState?.images?.length > 0 ? "flex-wrap gap-2 p-3 overflow-y-auto content-start" : "justify-center overflow-hidden items-center"}`}>
                {editorState.previewImage ? (
                    <>
                        <img
                            className="h-full w-full object-cover"
                            src={editorState.previewImage}
                            alt="Cover preview"
                        />
                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2">
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="rounded-full text-xs font-medium px-3.5 py-1.5 bg-white text-[#242424] hover:bg-gray-100"
                            >
                                Replace cover
                            </button>
                            <button
                                type="button"
                                onClick={() => dispatch(removePreviewImage())}
                                className="rounded-full text-xs font-medium px-3.5 py-1.5 bg-white text-red-600 hover:bg-red-50"
                            >
                                Remove
                            </button>
                        </div>
                    </>
                ) : editorState?.images?.length > 0 ? (
                    editorState.images.map((e, i) => (
                        <img
                            key={i}
                            src={e}
                            alt={`Story image ${i + 1}`}
                            onClick={() => dispatch(setPreviewImage(e))}
                            className="w-24 h-24 object-cover rounded-sm cursor-pointer border border-gray-200 hover:border-[#1a8917]"
                        />
                    ))
                ) : (
                    <p className="text-sm text-gray-500 px-8 text-center">
                        Include a high-quality image in your story to make it more inviting to readers.
                    </p>
                )}
            </div>

            <div className="flex items-center justify-between mt-3">
                <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs font-medium px-3.5 py-1.5 rounded-full border border-gray-300 text-[#242424] hover:bg-gray-50 disabled:opacity-60"
                >
                    {uploading ? "Uploading..." : "Upload cover image"}
                </button>
                {editorState.previewImage && (
                    <button
                        type="button"
                        onClick={() => dispatch(removePreviewImage())}
                        className="text-xs text-red-600 hover:underline"
                    >
                        Remove cover
                    </button>
                )}
            </div>
        </div>
    );
};

export default PreviewImageSelect;
