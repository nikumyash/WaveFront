import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import notify from "react-hot-toast";
import { customAxios } from "../utils/axios";
import BlogCard from "../components/BlogCard";

const SeriesPage = () => {
    const { slug } = useParams();
    const navigateTo = useNavigate();
    const curUser = useSelector((state) => state?.user?.user);
    const [allSeries, setAllSeries] = useState([]);
    const [activeSeries, setActiveSeries] = useState(null);
    const [isOwner, setIsOwner] = useState(false);
    const [myStories, setMyStories] = useState([]);
    const [selectedBlogIds, setSelectedBlogIds] = useState([]);
    const [showAddPicker, setShowAddPicker] = useState(false);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [showCreate, setShowCreate] = useState(false);
    const [loading, setLoading] = useState(true);

    const loadSeriesDetail = useCallback(async () => {
        if (!slug) return;
        try {
            const res = await customAxios.get(`/series/${slug}`);
            setActiveSeries(res?.data?.series || null);
            setIsOwner(Boolean(res?.data?.isOwner));
        } catch {
            notify("Publication not found");
            navigateTo("/series");
        } finally {
            setLoading(false);
        }
    }, [slug, navigateTo]);

    useEffect(() => {
        setLoading(true);
        setShowAddPicker(false);
        if (slug) {
            loadSeriesDetail();
        } else {
            setActiveSeries(null);
            customAxios.get("/series")
                .then((res) => setAllSeries(res?.data?.series || []))
                .catch(() => notify("Could not load publications"))
                .finally(() => setLoading(false));
        }
    }, [slug, loadSeriesDetail]);

    useEffect(() => {
        if (!curUser) {
            setMyStories([]);
            return;
        }
        if (showCreate || isOwner) {
            customAxios.get("/blog/my-stories?status=published&limit=50")
                .then((res) => setMyStories(res?.data?.blogs || []))
                .catch(() => {});
        }
    }, [curUser, showCreate, isOwner]);

    const toggleCreateSelection = (blogId) => {
        setSelectedBlogIds((prev) =>
            prev.includes(blogId) ? prev.filter((id) => id !== blogId) : [...prev, blogId]
        );
    };

    const handleCreateSeries = async (e) => {
        e.preventDefault();
        const trimmed = title.trim();
        if (!trimmed) return;
        try {
            const res = await customAxios.post("/series", {
                title: trimmed,
                description: description.trim(),
                blogIds: selectedBlogIds,
            });
            setTitle("");
            setDescription("");
            setSelectedBlogIds([]);
            setShowCreate(false);
            notify("Publication created");
            navigateTo(`/series/${res.data.series.slug}`);
        } catch {
            notify("Could not create publication");
        }
    };

    const handleAddStory = async (blogId) => {
        try {
            await customAxios.post(`/series/${slug}/add`, { blogId });
            notify("Story added");
            await loadSeriesDetail();
        } catch {
            notify("Could not add story");
        }
    };

    const handleRemoveStory = async (blogId) => {
        try {
            await customAxios.post(`/series/${slug}/remove`, { blogId });
            setActiveSeries((prev) => prev ? {
                ...prev,
                stories: (prev.stories || []).filter((s) => s.blogId !== blogId),
            } : prev);
            notify("Removed from series");
        } catch {
            notify("Could not remove story");
        }
    };

    const handleMoveStory = async (index, direction) => {
        const stories = [...(activeSeries?.stories || [])];
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= stories.length) return;

        const [moved] = stories.splice(index, 1);
        stories.splice(targetIndex, 0, moved);

        setActiveSeries((prev) => prev ? { ...prev, stories } : prev);
        try {
            await customAxios.post(`/series/${slug}/reorder`, {
                order: stories.map((s) => s.blogId),
            });
        } catch {
            notify("Could not save new order");
            await loadSeriesDetail();
        }
    };

    const handleDeleteSeries = async () => {
        try {
            await customAxios.delete(`/series/${slug}`);
            notify("Publication deleted");
            navigateTo("/series");
        } catch {
            notify("Could not delete publication");
        }
    };

    if (slug) {
        const existingIds = new Set((activeSeries?.stories || []).map((s) => s.blogId));
        const availableStories = myStories.filter((s) => !existingIds.has(s.blogId));

        return (
            <div className="w-full min-h-screen bg-white">
                <div className="w-full max-w-[728px] mx-auto px-4 sm:px-6 pt-12 pb-16">
                    <Link to="/series" className="text-xs text-[#6b6b6b] hover:text-[#242424] hover:underline">
                        ← All publications &amp; series
                    </Link>
                    {loading && <div className="py-12 text-center text-sm text-gray-500">Loading series...</div>}
                    {!loading && activeSeries && (
                        <>
                            <div className="mt-4 pb-6 border-b border-gray-200">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <span className="inline-block text-xs font-medium text-[#1a8917] bg-green-50 border border-green-200 px-2.5 py-0.5 rounded-full mb-3">
                                            Publication · {activeSeries.stories?.length || 0} {activeSeries.stories?.length === 1 ? "part" : "parts"}
                                        </span>
                                        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#242424] tracking-tight">
                                            {activeSeries.title}
                                        </h1>
                                    </div>
                                    {isOwner && (
                                        <div className="flex items-center gap-2 flex-none">
                                            <button
                                                type="button"
                                                onClick={() => setShowAddPicker((v) => !v)}
                                                className="text-xs font-medium px-3.5 py-1.5 rounded-full bg-[#1a8917] text-white hover:bg-[#156d12] whitespace-nowrap"
                                            >
                                                {showAddPicker ? "Done" : "+ Add stories"}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleDeleteSeries}
                                                className="text-xs font-medium px-3 py-1.5 rounded-full border border-red-200 text-red-600 hover:bg-red-50 whitespace-nowrap"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {activeSeries.description && (
                                    <p className="text-base text-[#6b6b6b] mt-2 leading-relaxed">{activeSeries.description}</p>
                                )}
                                <div className="flex items-center gap-2 mt-4">
                                    <Link to={`/u/${activeSeries.owner?.username}`} className="w-6 h-6 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center text-xs">
                                        {activeSeries.owner?.profileImg
                                            ? <img src={activeSeries.owner.profileImg} alt={activeSeries.owner.name} className="w-full h-full object-cover" />
                                            : activeSeries.owner?.name?.[0]?.toUpperCase()}
                                    </Link>
                                    <span className="text-sm text-[#242424]">Curated by <Link to={`/u/${activeSeries.owner?.username}`} className="font-medium hover:underline">{activeSeries.owner?.name}</Link></span>
                                </div>
                            </div>

                            {/* Inline add stories panel for owner */}
                            {isOwner && showAddPicker && (
                                <div className="my-6 p-4 border border-gray-200 rounded-md bg-[#f9f9f9]">
                                    <h3 className="text-sm font-semibold text-[#242424] mb-3">Add your published stories</h3>
                                    {availableStories.length === 0 ? (
                                        <p className="text-xs text-[#6b6b6b]">All of your published stories are already in this publication.</p>
                                    ) : (
                                        <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
                                            {availableStories.map((story) => (
                                                <div key={story.blogId} className="flex items-center justify-between gap-3 bg-white border border-gray-200 rounded px-3 py-2">
                                                    <span className="text-sm text-[#242424] truncate">{story.title}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleAddStory(story.blogId)}
                                                        className="text-xs font-medium px-3 py-1 rounded-full bg-[#1a8917] text-white hover:bg-[#156d12] whitespace-nowrap"
                                                    >
                                                        Add
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {(!activeSeries.stories || activeSeries.stories.length === 0) && (
                                <div className="py-16 text-center text-sm text-gray-500">
                                    No parts added yet.{isOwner ? " Click \"+ Add stories\" above to add stories." : ""}
                                </div>
                            )}

                            {(activeSeries.stories || []).map((story, idx) => (
                                <div key={story.blogId} className="relative">
                                    <div className="flex items-center justify-between pt-5 -mb-4">
                                        <span className="text-xs font-semibold uppercase tracking-wide text-[#1a8917]">
                                            Part {idx + 1}
                                        </span>
                                        {isOwner && (
                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    disabled={idx === 0}
                                                    onClick={() => handleMoveStory(idx, -1)}
                                                    title="Move up"
                                                    className="text-xs px-2 py-0.5 rounded border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-30"
                                                >
                                                    ↑
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={idx === activeSeries.stories.length - 1}
                                                    onClick={() => handleMoveStory(idx, 1)}
                                                    title="Move down"
                                                    className="text-xs px-2 py-0.5 rounded border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-30"
                                                >
                                                    ↓
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveStory(story.blogId)}
                                                    className="text-xs text-red-600 hover:underline ml-2"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    <BlogCard
                                        publishedAt={story.publishedAt}
                                        blogId={story.blogId}
                                        title={story.title}
                                        authorUsername={story?.author?.username}
                                        topics={story.topics}
                                        previewImg={story.previewImg}
                                        profileImg={story?.author?.profileImg}
                                        authorName={story?.author?.name}
                                        subtitle={story.subtitle}
                                        metadata={story.metadata}
                                    />
                                </div>
                            ))}
                        </>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="w-full min-h-screen bg-white">
            <div className="w-full max-w-[960px] mx-auto px-4 sm:px-6 pt-12 pb-16">
                <div className="pb-6 border-b border-gray-200 flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#242424]">Publications &amp; Series</h1>
                        <p className="text-sm text-[#6b6b6b] mt-1">Multi-part guides and curated collections</p>
                    </div>
                    {curUser && (
                        <button
                            type="button"
                            onClick={() => setShowCreate((v) => !v)}
                            className="whitespace-nowrap bg-[#1a8917] text-white text-sm font-medium rounded-full px-4 py-2 hover:bg-[#156d12]"
                        >
                            {showCreate ? "Cancel" : "New publication"}
                        </button>
                    )}
                </div>

                {showCreate && (
                    <form onSubmit={handleCreateSeries} className="my-6 p-5 border border-gray-200 rounded-md bg-[#f9f9f9] flex flex-col gap-3 max-w-2xl">
                        <input
                            type="text"
                            maxLength={100}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Publication or series title"
                            className="w-full text-sm border border-gray-300 rounded px-3 py-2 bg-white outline-none focus:border-[#242424]"
                        />
                        <textarea
                            rows={2}
                            maxLength={300}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="What is this series about? (optional)"
                            className="w-full text-sm border border-gray-300 rounded px-3 py-2 bg-white outline-none focus:border-[#242424] resize-none"
                        />

                        {myStories.length > 0 && (
                            <div className="mt-1">
                                <p className="text-xs font-medium text-[#242424] mb-2">
                                    Add stories now (optional · {selectedBlogIds.length} selected)
                                </p>
                                <div className="max-h-48 overflow-y-auto flex flex-col gap-1.5 bg-white border border-gray-200 rounded p-2">
                                    {myStories.map((story) => {
                                        const checked = selectedBlogIds.includes(story.blogId);
                                        return (
                                            <label key={story.blogId} className="flex items-center gap-2.5 text-sm text-[#242424] px-2 py-1 rounded hover:bg-gray-50 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    onChange={() => toggleCreateSelection(story.blogId)}
                                                    className="accent-[#1a8917]"
                                                />
                                                <span className="truncate">{story.title}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end mt-1">
                            <button
                                type="submit"
                                className="bg-[#1a8917] text-white text-sm font-medium rounded-full px-5 py-1.5 hover:bg-[#156d12]"
                            >
                                Create publication
                            </button>
                        </div>
                    </form>
                )}

                {loading && <div className="py-16 text-center text-sm text-gray-500">Loading publications...</div>}

                {!loading && allSeries.length === 0 && (
                    <div className="py-16 text-center text-sm text-gray-500">
                        No publications yet.{curUser ? " Create the first one above!" : ""}
                    </div>
                )}

                {!loading && allSeries.length > 0 && (
                    <div className="divide-y divide-gray-200 my-4">
                        {allSeries.map((s) => (
                            <Link
                                key={s.slug}
                                to={`/series/${s.slug}`}
                                className="py-7 flex items-start justify-between gap-6 group"
                            >
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="w-5 h-5 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center text-[10px] font-medium flex-none">
                                            {s.owner?.profileImg
                                                ? <img src={s.owner.profileImg} alt={s.owner.name} className="w-full h-full object-cover" />
                                                : s.owner?.name?.[0]?.toUpperCase()}
                                        </div>
                                        <span className="text-xs text-[#242424]">{s.owner?.name}</span>
                                        <span className="text-gray-300">·</span>
                                        <span className="text-xs text-[#6b6b6b]">
                                            {s.stories?.length || 0} {s.stories?.length === 1 ? "part" : "parts"}
                                        </span>
                                    </div>
                                    <h2 className="font-serif text-2xl font-bold text-[#242424] group-hover:underline leading-snug">
                                        {s.title}
                                    </h2>
                                    {s.description && (
                                        <p className="text-[15px] text-[#6b6b6b] mt-1.5 line-clamp-2 leading-relaxed max-w-2xl">
                                            {s.description}
                                        </p>
                                    )}
                                </div>
                                <span className="text-sm text-[#1a8917] font-medium whitespace-nowrap pt-6 hidden sm:inline">
                                    Read series →
                                </span>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SeriesPage;
