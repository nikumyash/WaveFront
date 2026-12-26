import {useState,useEffect} from "react";
import { customAxios } from "../utils/axios";
import notify from "react-hot-toast";
import {useNavigate} from "react-router-dom";
import ShareBlogPopover from "../components/ShareBlogPopover";

const ManageBlogs = () => {
    const navigateTo = useNavigate();
    const [activeTab, setActiveTab] = useState("published");
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        customAxios.get(`/blog/my-stories?status=${activeTab}`)
            .then((res) => {
                setBlogs(res?.data?.blogs || []);
            })
            .catch(() => {
                notify("Something went wrong. Please reload the page.");
            })
            .finally(() => setLoading(false));
    }, [activeTab]);

    return (
        <div className="w-full min-h-screen bg-white">
            <div className="w-full max-w-[728px] mx-auto px-4 sm:px-6 pt-12 pb-6 flex items-center justify-between gap-4">
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#242424]">Your stories</h1>
                <div className="flex items-center gap-3">
                    <button
                        onClick={()=>navigateTo("/me/stats")}
                        className="whitespace-nowrap border border-gray-300 text-[#242424] text-sm font-medium rounded-full px-4 py-2 hover:bg-gray-50"
                    >
                        Stats
                    </button>
                    <button
                        onClick={()=>navigateTo("/editor")}
                        className="whitespace-nowrap bg-[#1a8917] text-white text-sm font-medium rounded-full px-4 py-2 hover:bg-[#156d12]"
                    >
                        Write a story
                    </button>
                </div>
            </div>

            <div className="w-full max-w-[728px] mx-auto px-4 sm:px-6">
                <div className="flex gap-6 text-sm border-b border-gray-200">
                    <button
                        onClick={() => setActiveTab("published")}
                        className={`pb-3 ${activeTab === "published" ? "text-[#242424] font-medium border-b-2 border-[#242424]" : "text-gray-500 hover:text-[#242424]"}`}
                    >
                        Published
                    </button>
                    <button
                        onClick={() => setActiveTab("draft")}
                        className={`pb-3 ${activeTab === "draft" ? "text-[#242424] font-medium border-b-2 border-[#242424]" : "text-gray-500 hover:text-[#242424]"}`}
                    >
                        Drafts
                    </button>
                </div>

                <div className="w-full my-4">
                    {loading && <div className="py-12 text-center text-sm text-gray-500">Loading stories...</div>}
                    {!loading && blogs.map((blog, i) => (
                        <div key={blog.blogId || i} className="py-5 flex gap-1.5 flex-col w-full border-b border-gray-200">
                            <div className="flex items-center gap-2">
                                <h2
                                    onClick={() => navigateTo(activeTab === "draft" ? `/p/${blog.blogId}/edit` : `/p/${blog.blogId}`)}
                                    className="text-lg font-bold text-[#242424] cursor-pointer hover:underline leading-snug"
                                >
                                    {blog.title}
                                </h2>
                                {blog.status === "draft" && (
                                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-800 border border-yellow-200">Draft</span>
                                )}
                            </div>
                            {blog.subtitle && <p className="text-[15px] text-[#6b6b6b] font-serif line-clamp-2">{blog.subtitle}</p>}
                            <div className="flex items-center justify-between mt-2">
                                <p className="text-[#6b6b6b] text-xs">
                                    {activeTab === "draft" ? "Last edited " : "Published "}
                                    {new Date(blog?.publishedAt).toDateString().split(' ').slice(1).join(' ')}
                                    {activeTab === "published" && ` · ${blog?.metadata?.totalViews || 0} views · ${blog?.metadata?.totalLikes || 0} claps`}
                                </p>
                                <ShareBlogPopover blogId={blog.blogId} isEditable={true}/>
                            </div>
                        </div>
                    ))}
                    {!loading && blogs.length === 0 && (
                        <div className="py-16 text-base text-gray-500 text-center">
                            {activeTab === "draft" ? "No drafts saved yet." : "You haven't published any stories yet."}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ManageBlogs;
