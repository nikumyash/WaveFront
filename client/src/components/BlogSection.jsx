import { useEffect, useRef, useState } from 'react';
import {useParams, useNavigate, Link} from "react-router-dom";
import { customAxios } from '../utils/axios';
import notify from "react-hot-toast";
import Output from "editorjs-react-renderer"
import ShareBlogPopover from "./ShareBlogPopover";
import SaveToListPopover from "./SaveToListPopover";
import CodeBlock from "./CodeBlock";
import {useDispatch,useSelector} from "react-redux";
import { setCommentModal, setSigninModal } from '../slice/modalSlice';

const BlogSection = () => {
    const {slug} = useParams();
    const curUser = useSelector(state=>state.user.user);
    const dispatch = useDispatch();
    const navigateTo = useNavigate();
    const [blog,setBlog] = useState(null);
    const [userClaps, setUserClaps] = useState(0);
    const [isBookmarked, setIsBookmarked] = useState(false);
    const [progress, setProgress] = useState(0);
    const [seriesInfo, setSeriesInfo] = useState(null);
    const [highlights, setHighlights] = useState([]);
    const [selectionText, setSelectionText] = useState("");
    const [selectionPos, setSelectionPos] = useState(null);
    const [noteDraft, setNoteDraft] = useState("");
    const [showNoteInput, setShowNoteInput] = useState(false);
    const articleRef = useRef(null);

    useEffect(()=>{
        customAxios.get("/blog/"+slug).then(res=>{
            setBlog(res?.data);
            setUserClaps(res?.data?.userClaps || 0);
            setIsBookmarked(Boolean(res?.data?.isBookmarked));
        }).catch(()=>{
            notify("Something went wrong. Please Refresh the page. If the problem still persists contact us.")
            navigateTo("/notfound");
        });
        customAxios.get("/series/for-blog/"+slug).then(res=>{
            setSeriesInfo(res?.data?.series || null);
        }).catch(()=>{});
    },[slug,navigateTo]);

    useEffect(() => {
        if (!curUser) {
            setHighlights([]);
            return;
        }
        customAxios.get("/highlights/" + slug).then((res) => {
            setHighlights(res?.data?.highlights || []);
        }).catch(() => {});
    }, [slug, curUser]);

    useEffect(() => {
        const onScroll = () => {
            const el = articleRef.current;
            if (!el) return;
            const rect = el.getBoundingClientRect();
            const articleTop = rect.top + window.scrollY;
            const articleBottom = articleTop + el.offsetHeight;
            const start = Math.max(0, articleTop - 80);
            const end = Math.max(start + 1, articleBottom - window.innerHeight);
            const pct = ((window.scrollY - start) / (end - start)) * 100;
            setProgress(Math.min(100, Math.max(0, pct)));
        };
        window.addEventListener("scroll", onScroll);
        window.addEventListener("resize", onScroll);
        onScroll();
        return () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, [blog]);

    const handleTextSelection = () => {
        const sel = window.getSelection();
        const text = sel ? sel.toString().trim() : "";
        if (text.length < 3) {
            if (!showNoteInput) {
                setSelectionText("");
                setSelectionPos(null);
            }
            return;
        }
        const range = sel.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        setSelectionText(text.slice(0, 1000));
        setSelectionPos({
            top: rect.top + window.scrollY - 46,
            left: Math.max(16, rect.left + rect.width / 2 - 95),
        });
    };

    const saveHighlight = async (note = "") => {
        if (!curUser) {
            dispatch(setSigninModal({ isOpen: true, data: null }));
            return;
        }
        if (!selectionText) return;
        try {
            const res = await customAxios.post(`/highlights/${slug}`, { text: selectionText, note });
            setHighlights((prev) => [res.data.highlight, ...prev]);
            setSelectionText("");
            setSelectionPos(null);
            setNoteDraft("");
            setShowNoteInput(false);
            window.getSelection()?.removeAllRanges();
            notify(note ? "Note saved" : "Passage highlighted");
        } catch {
            notify("Could not save highlight");
        }
    };

    const removeHighlight = async (id) => {
        try {
            await customAxios.delete(`/highlights/${id}`);
            setHighlights((prev) => prev.filter((h) => h._id !== id));
        } catch {
            notify("Could not remove highlight");
        }
    };

    const handleClap = () => {
        if(!curUser){
            dispatch(setSigninModal({isOpen:true,data:null}));
            return;
        }
        if(userClaps >= 50){
            notify("You've reached the maximum of 50 claps for this story.");
            return;
        }
        customAxios.post(`/blog/${slug}/clap`, { count: 1 }).then((res) => {
            const { totalLikes, userClaps: updatedClaps } = res.data;
            setUserClaps(updatedClaps);
            setBlog((prev) => prev ? {
                ...prev,
                isLiked: true,
                blog: {
                    ...prev.blog,
                    metadata: { ...prev.blog.metadata, totalLikes },
                },
            } : prev);
        }).catch(()=>{
            notify("Something went wrong");
        });
    };

    const handleBookmark = () => {
        if(!curUser){
            dispatch(setSigninModal({isOpen:true,data:null}));
            return;
        }
        customAxios.post(`/blog/${slug}/bookmark`).then((res) => {
            const saved = Boolean(res?.data?.isBookmarked);
            setIsBookmarked(saved);
            notify(saved ? "Saved to library" : "Removed from library");
        }).catch(()=>{
            notify("Something went wrong");
        });
    };

    useEffect(()=>{
        customAxios.post("/view?blogId="+slug).catch(()=>{});
    },[slug]);

    const actionBar = (borderClass) => (
        <div className={`w-full flex text-gray-500 items-center justify-between px-2 my-4 gap-2 py-3 mx-auto max-w-[680px] ${borderClass}`}>
            <div className='flex items-center gap-5'>
                <button
                    type="button"
                    onClick={handleClap}
                    title={userClaps >= 50 ? "Max 50 claps reached" : `Clap (${userClaps}/50)`}
                    className={`flex items-center gap-1.5 text-sm ${userClaps > 0 ? "text-[#242424]" : "text-gray-500 hover:text-[#242424]"}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={userClaps > 0 ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5} className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6.633 10.25c.806 0 1.533-.446 2.031-1.08a9.041 9.041 0 0 1 2.861-2.4c.723-.384 1.35-.956 1.653-1.715a4.498 4.498 0 0 0 .322-1.672V2.75a.75.75 0 0 1 .75-.75 2.25 2.25 0 0 1 2.25 2.25c0 1.152-.26 2.243-.723 3.218-.266.558.107 1.282.725 1.282m0 0h3.126c1.026 0 1.945.694 2.054 1.715.045.422.068.85.068 1.285a11.95 11.95 0 0 1-2.649 7.521c-.388.482-.987.729-1.605.729H13.48c-.483 0-.964-.078-1.423-.23l-3.114-1.04a4.501 4.501 0 0 0-1.423-.23H5.904m10.598-9.75H14.25M5.904 18.5c.083.205.173.405.27.602.197.4-.078.898-.523.898h-.908c-.889 0-1.713-.518-1.972-1.368a12 12 0 0 1-.521-3.507c0-1.553.295-3.036.831-4.398C3.387 9.953 4.167 9.5 5 9.5h1.053c.472 0 .745.556.5.96a8.958 8.958 0 0 0-1.302 4.665c0 1.194.232 2.333.654 3.375Z" />
                    </svg>
                    <span>{blog?.blog?.metadata?.totalLikes ?? 0}</span>
                    {userClaps > 0 && <span className="text-[11px] bg-gray-100 text-[#242424] px-1.5 py-0.5 rounded-full">+{userClaps}</span>}
                </button>
                <button
                    type="button"
                    onClick={()=>dispatch(setCommentModal({isOpen:true,data:{parentComment:null,reply:false,curBlog:blog?.blog?.blogId}}))}
                    className='flex items-center gap-1.5 text-sm hover:text-[#242424]'
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 0 1-.923 1.785A5.969 5.969 0 0 0 6 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337Z" />
                    </svg>
                    <span>{blog?.blog?.metadata?.totalComments ?? 0}</span>
                </button>
                <div className='flex items-center gap-1.5 text-sm' title='Views'>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                    </svg>
                    <span>{blog?.blog?.metadata?.totalViews ?? 0}</span>
                </div>
            </div>
            <div className='flex items-center gap-1.5'>
                <button
                    type="button"
                    onClick={handleBookmark}
                    title={isBookmarked ? "Remove from library" : "Save to library"}
                    className={`p-1.5 rounded-full hover:bg-gray-100 ${isBookmarked ? "text-[#242424]" : "text-gray-500 hover:text-[#242424]"}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={isBookmarked ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5} className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z" />
                    </svg>
                </button>
                <SaveToListPopover blogId={blog?.blog?.blogId} />
                <ShareBlogPopover blogId={blog?.blog?.blogId} isEditable={blog?.isEditable}/>
            </div>
        </div>
    );

  return (
    <section className='w-full px-4 sm:px-6 pb-16 relative'>
        {/* Reading Progress Bar (tracks article body only) */}
        <div className="fixed top-0 left-0 w-full h-[3px] z-[60] bg-transparent pointer-events-none">
            <div className="h-full bg-[#1a8917]" style={{ width: `${progress}%` }} />
        </div>

        {/* Floating selection toolbar for highlights & notes */}
        {selectionText && selectionPos && (
            <div
                className="absolute z-50 bg-[#242424] text-white rounded-md shadow-lg px-2 py-1.5 flex items-center gap-2 text-xs"
                style={{ top: selectionPos.top, left: selectionPos.left }}
            >
                {!showNoteInput ? (
                    <>
                        <button type="button" onClick={() => saveHighlight("")} className="px-2 py-1 hover:bg-white/10 rounded whitespace-nowrap">
                            Highlight
                        </button>
                        <button type="button" onClick={() => setShowNoteInput(true)} className="px-2 py-1 hover:bg-white/10 rounded whitespace-nowrap">
                            Add note
                        </button>
                        <button
                            type="button"
                            onClick={() => { setSelectionText(""); setSelectionPos(null); }}
                            className="px-1.5 py-1 text-gray-300 hover:text-white"
                        >
                            ×
                        </button>
                    </>
                ) : (
                    <div className="flex items-center gap-1.5">
                        <input
                            type="text"
                            autoFocus
                            value={noteDraft}
                            onChange={(e) => setNoteDraft(e.target.value)}
                            placeholder="Write a note..."
                            className="bg-white text-[#242424] text-xs px-2 py-1 rounded outline-none w-44"
                        />
                        <button type="button" onClick={() => saveHighlight(noteDraft)} className="bg-[#1a8917] px-2.5 py-1 rounded text-white">
                            Save
                        </button>
                        <button
                            type="button"
                            onClick={() => { setShowNoteInput(false); setNoteDraft(""); setSelectionText(""); setSelectionPos(null); }}
                            className="px-1.5 py-1 text-gray-300 hover:text-white"
                        >
                            ×
                        </button>
                    </div>
                )}
            </div>
        )}

        {/* Heading */}
        <div className='pt-12 w-full mx-auto max-w-[680px]'>
            {seriesInfo && (
                <Link
                    to={`/series/${seriesInfo.slug}`}
                    className="inline-block mb-3 text-xs font-medium text-[#1a8917] bg-green-50 border border-green-200 px-3 py-1 rounded-full hover:bg-green-100"
                >
                    {seriesInfo.title} · Part {seriesInfo.partNumber} of {seriesInfo.totalParts}
                </Link>
            )}
            {blog?.blog?.status === "draft" && (
                <span className="inline-block mb-3 ml-2 text-xs px-2.5 py-0.5 rounded-full bg-yellow-50 text-yellow-800 border border-yellow-200">
                    Draft — only visible to you
                </span>
            )}
            <h1 className='font-serif font-bold text-3xl sm:text-[42px] leading-tight tracking-tight text-[#242424]'>{blog?.blog?.title}</h1>
            {blog?.blog?.subtitle && <p className='mt-3 text-lg sm:text-xl text-[#6b6b6b] font-sans leading-relaxed'>{blog?.blog?.subtitle}</p>}
        </div>

        {/* Author */}
        <div className='py-7 w-full flex items-center gap-3 mx-auto max-w-[680px]'>
            <Link to={"/u/"+blog?.blog?.author?.username} className='w-11 h-11 rounded-full overflow-hidden bg-gray-200 text-gray-600 font-medium flex items-center justify-center flex-none'>
                {blog?.blog?.author?.profileImg ? <img className='h-full w-full object-cover' src={blog?.blog?.author?.profileImg} alt={blog?.blog?.author?.name}/> : blog?.blog?.author?.name?.[0]?.toUpperCase()}
            </Link>
            <div>
                <Link to={"/u/"+blog?.blog?.author?.username} className='text-sm font-medium text-[#242424] hover:underline'>{blog?.blog?.author?.name}</Link>
                <h2 className='text-xs text-gray-500 mt-0.5'>{blog?.blog?.publishedAt ? new Date(blog?.blog?.publishedAt).toDateString().split(' ').slice(1).join(' ') : ""}</h2>
            </div>
        </div>

        {actionBar("border-y border-gray-200")}

        <div
            ref={articleRef}
            onMouseUp={handleTextSelection}
            className='mx-auto w-full prose prose-lg font-serif text-[#242424] max-w-[680px] mt-8 leading-8'
        >
            <Output
                data={blog?.blog?.content}
                renderers={{ codeBox: CodeBlock, code: CodeBlock }}
            />
        </div>

        {/* Topics */}
        <div className='w-full mt-14 mb-4 flex items-center flex-wrap gap-2 mx-auto max-w-[680px]'>
            {blog?.blog?.topics.map((topic,i)=><Link to={`/topic/${topic}`} key={i} className='py-1.5 px-3.5 bg-[#f2f2f2] hover:bg-gray-200 text-[#242424] rounded-full text-sm'>{topic}</Link>)}
        </div>

        {/* Series prev/next navigation (flat editorial Medium style) */}
        {seriesInfo && (seriesInfo.prevStory || seriesInfo.nextStory) && (
            <div className="mx-auto max-w-[680px] my-10 py-6 border-y border-gray-200">
                <div className="flex items-center justify-between mb-5">
                    <Link to={`/series/${seriesInfo.slug}`} className="text-xs uppercase tracking-wider font-semibold text-[#1a8917] hover:underline">
                        {seriesInfo.title}
                    </Link>
                    <span className="text-xs text-[#6b6b6b]">Part {seriesInfo.partNumber} of {seriesInfo.totalParts}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {seriesInfo.prevStory ? (
                        <Link to={`/p/${seriesInfo.prevStory.blogId}`} className="group">
                            <p className="text-xs text-[#6b6b6b]">← Previous part</p>
                            <p className="font-serif text-base font-bold text-[#242424] group-hover:underline line-clamp-2 mt-1">
                                {seriesInfo.prevStory.title}
                            </p>
                        </Link>
                    ) : <div />}
                    {seriesInfo.nextStory ? (
                        <Link to={`/p/${seriesInfo.nextStory.blogId}`} className="group sm:text-right">
                            <p className="text-xs text-[#6b6b6b]">Next part →</p>
                            <p className="font-serif text-base font-bold text-[#242424] group-hover:underline line-clamp-2 mt-1">
                                {seriesInfo.nextStory.title}
                            </p>
                        </Link>
                    ) : <div />}
                </div>
            </div>
        )}

        {/* Highlights & inline notes (flat editorial left-rule style) */}
        {highlights.length > 0 && (
            <div className="mx-auto max-w-[680px] my-10 pt-6 border-t border-gray-200">
                <h3 className="text-xs uppercase tracking-wider font-semibold text-[#6b6b6b] mb-5">
                    Your highlights &amp; notes ({highlights.length})
                </h3>
                <div className="flex flex-col divide-y divide-gray-100">
                    {highlights.map((h) => (
                        <div key={h._id} className="py-4 first:pt-0">
                            <blockquote className="pl-4 border-l-2 border-amber-400 font-serif text-base text-[#242424] leading-relaxed">
                                {h.text}
                            </blockquote>
                            {h.note && <p className="text-sm text-[#6b6b6b] mt-2 pl-4">{h.note}</p>}
                            <button
                                type="button"
                                onClick={() => removeHighlight(h._id)}
                                className="text-xs text-gray-400 hover:text-red-600 mt-2 pl-4"
                            >
                                Remove highlight
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {actionBar("border-t border-gray-200 mt-8")}
    </section>
  )
}

export default BlogSection
