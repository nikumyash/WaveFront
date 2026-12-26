import { useCallback, useEffect, useState, useRef } from "react";
import Editor from "../components/Editor";
import Navbar from "../components/Navbar";
import TextArea from "react-textarea-autosize";
import { useDispatch, useSelector } from "react-redux";
import { resetEditor, setContent, setEditorState, setTitle } from "../slice/editorSlice";
import { useParams, useNavigate } from "react-router-dom";
import { customAxios } from "../utils/axios";
import notify from "react-hot-toast";

const EditBlog = () => {
    const { slug } = useParams();
    const navigateTo = useNavigate();
    const dispatch = useDispatch();
    const editorTitle = useSelector((state) => state?.editor?.title);
    const editorContent = useSelector((state) => state?.editor?.content);
    const handleTextArea = useCallback((e) => {
        if (e.keyCode === 13) e.preventDefault();
    }, []);
    const [publishForm, setPublishForm] = useState(false);
    const ejref = useRef();

    const handlePublishClick = useCallback(async () => {
        if (ejref.current) {
            dispatch(setContent(await ejref.current.saver.save()));
        }
    }, [dispatch]);

    useEffect(() => {
        customAxios.get("/blog/" + slug)
            .then((res) => {
                if (!res.data.isEditable) navigateTo("/");
                dispatch(setEditorState(res.data.blog));
            })
            .catch(() => {
                notify("Something went wrong");
                navigateTo("/notfound");
            });
        return () => {
            dispatch(resetEditor());
        };
    }, [navigateTo, slug, dispatch]);

    useEffect(() => {
        if (publishForm) handlePublishClick();
    }, [publishForm, handlePublishClick]);

    return (
        <section className="min-h-screen bg-white">
            <Navbar editorMode={true} edit={true} slug={slug} publishForm={publishForm} setPublishForm={setPublishForm} />
            <main className={`max-w-[740px] px-5 sm:px-8 mx-auto pt-12 pb-32 ${publishForm ? "hidden" : ""}`}>
                <div className="mb-4">
                    <TextArea
                        onKeyDown={handleTextArea}
                        defaultValue={editorTitle || ""}
                        maxLength={150}
                        onChange={(e) => dispatch(setTitle(e.target.value))}
                        placeholder="Title"
                        className="resize-none w-full h-auto pl-4 border-l-2 border-transparent focus:border-gray-300 text-[#242424] placeholder-gray-300 outline-none text-3xl sm:text-[42px] leading-tight font-bold font-serif"
                    />
                </div>
                <div className="pl-4 text-[#242424]">
                    {editorTitle && <Editor initialData={editorContent} forwardRef={ejref} />}
                </div>
            </main>
        </section>
    );
};

export default EditBlog;
