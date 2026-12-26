import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import notify from "react-hot-toast";
import timeSetter from "./../utils/time";
import { customAxios } from "../utils/axios";
import { setSigninModal } from "../slice/modalSlice";

const formatCount = (num) => {
    if (!num) return "0";
    if (num >= 1000) return `${(num / 1000).toFixed(1).replace(/\.0$/, "")}K`;
    return String(num);
};

// eslint-disable-next-line react/prop-types
const BlogCard = ({title,subtitle,previewImg,publishedAt,profileImg,authorUsername,authorName,blogId,topics,metadata,isBookmarked:initialBookmarked}) => {
    const timeAgo = new timeSetter('en-US');
    const dispatch = useDispatch();
    const curUser = useSelector((state) => state?.user?.user);
    const [saved, setSaved] = useState(Boolean(initialBookmarked));

    useEffect(() => {
        setSaved(Boolean(initialBookmarked));
    }, [initialBookmarked]);

    const handleBookmark = async () => {
        if (!curUser) {
            dispatch(setSigninModal({ isOpen: true, data: null }));
            return;
        }
        try {
            const res = await customAxios.post(`/blog/${blogId}/bookmark`);
            setSaved(Boolean(res?.data?.isBookmarked));
            notify(res?.data?.isBookmarked ? "Saved to library" : "Removed from library");
        } catch {
            notify("Something went wrong.");
        }
    };

    // eslint-disable-next-line react/prop-types
    const totalLikes = metadata?.totalLikes ?? 0;
    // eslint-disable-next-line react/prop-types
    const totalComments = metadata?.totalComments ?? 0;
    // eslint-disable-next-line react/prop-types
    const totalViews = metadata?.totalViews ?? 0;
  return (
    <article className="flex w-full border-b border-gray-200 py-7">
        <div className="flex flex-col w-full">
            <div className="flex items-center gap-2 mb-2.5">
                <Link to={"/u/"+authorUsername} className="bg-gray-200 text-gray-600 text-xs font-medium flex items-center justify-center overflow-hidden w-6 h-6 rounded-full flex-none">
                    {profileImg ? <img src={profileImg} alt={authorName} className="object-cover h-full w-full"/> : authorName?.[0]?.toUpperCase()}
                </Link>
                <Link to={"/u/"+authorUsername} className="text-[13px] font-medium text-[#242424] hover:underline">{authorName}</Link>
                <span className="text-gray-300">·</span>
                <p className="text-[13px] text-[#6b6b6b]">{timeAgo.format(new Date(publishedAt))}</p>
            </div>
            <div className="flex items-start justify-between gap-6 sm:gap-12">
                <div className="flex flex-col flex-1 min-w-0">
                    <Link to={"/p/"+blogId} className="font-bold text-[#242424] line-clamp-2 text-xl sm:text-[22px] leading-snug tracking-tight hover:text-black">{title}</Link>
                    {subtitle && <p className="text-[15px] text-[#6b6b6b] font-serif hidden sm:block line-clamp-2 mt-1.5 leading-relaxed">{subtitle}</p>}
                </div>
                {previewImg && <Link to={"/p/"+blogId} className="flex-none w-24 h-16 sm:w-40 sm:h-[107px] overflow-hidden rounded-sm bg-gray-100">
                    <img src={previewImg} alt={title} className="h-full w-full object-cover"/>
                </Link>}
            </div>
            <div className="mt-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 text-xs text-[#6b6b6b]">
                    {topics && topics[0] && (
                        <Link to={"/topic/"+topics[0]} className="text-xs text-[#242424] px-2.5 py-1 bg-[#f2f2f2] hover:bg-gray-200 rounded-full inline-block">
                            {topics[0]}
                        </Link>
                    )}
                    <span className="flex items-center gap-1" title="Claps">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 text-[#6b6b6b]">
                            <path d="M7.493 18.5c-.425 0-.82-.236-.975-.632A7.48 7.48 0 0 1 6 15.125c0-1.75.599-3.358 1.602-4.634.151-.192.373-.309.6-.397.473-.183.89-.514 1.212-.924a9.042 9.042 0 0 1 2.861-2.4c.723-.384 1.35-.956 1.653-1.715a4.498 4.498 0 0 0 .322-1.672V2.75A.75.75 0 0 1 15 2a2.25 2.25 0 0 1 2.25 2.25c0 1.152-.26 2.243-.723 3.218-.266.558.107 1.282.725 1.282h3.126c1.026 0 1.945.694 2.054 1.715.045.422.068.85.068 1.285a11.95 11.95 0 0 1-2.649 7.521c-.388.482-.987.729-1.605.729H14.23c-.483 0-.964-.078-1.423-.23l-3.114-1.04a4.501 4.501 0 0 0-1.423-.23h-.777Z" />
                        </svg>
                        {formatCount(totalLikes)}
                    </span>
                    <span className="flex items-center gap-1" title="Comments">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 text-[#6b6b6b]">
                            <path fillRule="evenodd" d="M4.848 2.771A49.144 49.144 0 0 1 12 2.25c2.43 0 4.817.178 7.152.52 1.978.292 3.348 2.024 3.348 3.97v6.02c0 1.946-1.37 3.678-3.348 3.97a48.901 48.901 0 0 1-3.476.383.39.39 0 0 0-.297.17l-2.755 4.133a.75.75 0 0 1-1.248 0l-2.755-4.133a.39.39 0 0 0-.297-.17 48.9 48.9 0 0 1-3.476-.384c-1.978-.29-3.348-2.024-3.348-3.97V6.741c0-1.946 1.37-3.68 3.348-3.97Z" clipRule="evenodd" />
                        </svg>
                        {formatCount(totalComments)}
                    </span>
                    {totalViews > 0 && (
                        <span className="hidden xs:flex items-center gap-1" title="Views">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="w-3.5 h-3.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                            </svg>
                            {formatCount(totalViews)}
                        </span>
                    )}
                </div>
                <button
                    type="button"
                    onClick={handleBookmark}
                    title={saved ? "Remove from library" : "Save to library"}
                    className={`p-1 rounded-full ${saved ? "text-[#242424]" : "text-gray-400 hover:text-[#242424]"}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.75} className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z" />
                    </svg>
                </button>
            </div>
        </div>
    </article>
  )
}

export default BlogCard
