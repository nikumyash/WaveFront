import { useEffect, useState } from "react";
import { customAxios } from "../utils/axios";
import notify from "react-hot-toast";
import BlogCard from "../components/BlogCard";
import { Link } from "react-router-dom";

const LibraryPage = () => {
    const [savedBlogs, setSavedBlogs] = useState([]);
    const [lists, setLists] = useState([]);
    const [activeTab, setActiveTab] = useState("saved");
    const [newListName, setNewListName] = useState("");
    const [newListDesc, setNewListDesc] = useState("");
    const [showCreate, setShowCreate] = useState(false);
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        setLoading(true);
        try {
            const [bmRes, listRes] = await Promise.all([
                customAxios.get("/blog/bookmarks/list"),
                customAxios.get("/lists"),
            ]);
            setSavedBlogs(bmRes?.data?.blogs || []);
            setLists(listRes?.data?.lists || []);
        } catch {
            notify("Could not load your library.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleCreateList = async (e) => {
        e.preventDefault();
        const name = newListName.trim();
        if (!name) return;
        try {
            const res = await customAxios.post("/lists", { name, description: newListDesc.trim() });
            setNewListName("");
            setNewListDesc("");
            setShowCreate(false);
            notify(`Created list "${name}"`);
            await loadData();
            if (res?.data?.list?._id) setActiveTab(res.data.list._id);
        } catch {
            notify("Could not create list.");
        }
    };

    const handleDeleteList = async (listId, listName) => {
        try {
            await customAxios.delete(`/lists/${listId}`);
            notify(`Deleted list "${listName}"`);
            setActiveTab("saved");
            await loadData();
        } catch {
            notify("Could not delete list.");
        }
    };

    const activeList = lists.find((l) => l._id === activeTab);
    const displayedBlogs = activeTab === "saved" ? savedBlogs : (activeList?.blogs || []);

    return (
        <div className="w-full min-h-screen bg-white">
            <div className="w-full max-w-[728px] mx-auto px-4 sm:px-6 pt-12 pb-6 flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#242424]">Your library</h1>
                    <p className="text-sm text-[#6b6b6b] mt-1">Saved stories and custom reading lists</p>
                </div>
                <button
                    type="button"
                    onClick={() => setShowCreate((v) => !v)}
                    className="whitespace-nowrap bg-[#1a8917] text-white text-sm font-medium rounded-full px-4 py-2 hover:bg-[#156d12]"
                >
                    {showCreate ? "Cancel" : "New list"}
                </button>
            </div>

            <div className="w-full max-w-[728px] mx-auto px-4 sm:px-6">
                {showCreate && (
                    <form onSubmit={handleCreateList} className="mb-6 p-4 border border-gray-200 rounded-md bg-[#f9f9f9] flex flex-col gap-3">
                        <input
                            type="text"
                            maxLength={80}
                            value={newListName}
                            onChange={(e) => setNewListName(e.target.value)}
                            placeholder="List name (e.g. System Design, Weekend Reads)"
                            className="w-full text-sm border border-gray-300 rounded px-3 py-2 bg-white outline-none focus:border-[#242424]"
                        />
                        <input
                            type="text"
                            maxLength={200}
                            value={newListDesc}
                            onChange={(e) => setNewListDesc(e.target.value)}
                            placeholder="Short description (optional)"
                            className="w-full text-sm border border-gray-300 rounded px-3 py-2 bg-white outline-none focus:border-[#242424]"
                        />
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                className="bg-[#1a8917] text-white text-sm font-medium rounded-full px-5 py-1.5 hover:bg-[#156d12]"
                            >
                                Create list
                            </button>
                        </div>
                    </form>
                )}

                <div className="flex gap-6 text-sm border-b border-gray-200 overflow-x-auto">
                    <button
                        type="button"
                        onClick={() => setActiveTab("saved")}
                        className={`pb-3 whitespace-nowrap ${activeTab === "saved" ? "text-[#242424] font-medium border-b-2 border-[#242424]" : "text-gray-500 hover:text-[#242424]"}`}
                    >
                        Saved ({savedBlogs.length})
                    </button>
                    {lists.map((l) => (
                        <button
                            key={l._id}
                            type="button"
                            onClick={() => setActiveTab(l._id)}
                            className={`pb-3 whitespace-nowrap ${activeTab === l._id ? "text-[#242424] font-medium border-b-2 border-[#242424]" : "text-gray-500 hover:text-[#242424]"}`}
                        >
                            {l.name} ({l.blogs?.length || 0})
                        </button>
                    ))}
                </div>

                {activeList && (
                    <div className="flex items-center justify-between py-4 border-b border-gray-100">
                        <p className="text-sm text-[#6b6b6b]">{activeList.description || "Custom reading list"}</p>
                        <button
                            type="button"
                            onClick={() => handleDeleteList(activeList._id, activeList.name)}
                            className="text-xs text-red-600 hover:underline whitespace-nowrap"
                        >
                            Delete list
                        </button>
                    </div>
                )}

                <div className="pb-16">
                    {loading && <div className="py-12 text-center text-sm text-gray-500">Loading your library...</div>}
                    {!loading && displayedBlogs.length === 0 && (
                        <div className="py-16 text-center">
                            <p className="text-base text-[#242424] font-medium">
                                {activeTab === "saved" ? "Your reading list is empty" : "No stories in this list yet"}
                            </p>
                            <p className="text-sm text-[#6b6b6b] mt-1">
                                {activeTab === "saved"
                                    ? "Click the bookmark icon on any story to save it here."
                                    : "Open any story and use the Save to list button to add it here."}
                            </p>
                            <Link to="/" className="inline-block mt-6 bg-[#1a8917] text-white text-sm font-medium rounded-full px-5 py-2 hover:bg-[#156d12]">
                                Explore stories
                            </Link>
                        </div>
                    )}
                    {!loading && displayedBlogs.map((blog, i) => (
                        <BlogCard
                            key={blog.blogId || i}
                            publishedAt={blog.publishedAt}
                            blogId={blog.blogId}
                            title={blog.title}
                            authorUsername={blog?.author?.username}
                            topics={blog.topics}
                            previewImg={blog.previewImg}
                            profileImg={blog?.author?.profileImg}
                            authorName={blog?.author?.name}
                            subtitle={blog.subtitle}
                            metadata={blog.metadata}
                            isBookmarked={activeTab === "saved" ? true : blog.isBookmarked}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default LibraryPage;
