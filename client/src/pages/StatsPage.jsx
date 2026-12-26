import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import notify from "react-hot-toast";
import { customAxios } from "../utils/axios";

const formatNum = (n) => (n || 0).toLocaleString("en-US");

const StatsPage = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        customAxios.get("/blog/stats")
            .then((res) => setStats(res?.data))
            .catch(() => notify("Could not load your stats."))
            .finally(() => setLoading(false));
    }, []);

    const summary = stats?.summary || {};
    const stories = stats?.stories || [];

    return (
        <div className="w-full min-h-screen bg-white">
            <div className="w-full max-w-[960px] mx-auto px-4 sm:px-6 pt-12 pb-16">
                <div className="pb-6 border-b border-gray-200 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#242424]">Stats</h1>
                        <p className="text-sm text-[#6b6b6b] mt-1">Overview of how your stories are performing</p>
                    </div>
                    <Link to="/me/stories" className="text-sm text-[#1a8917] font-medium hover:underline">
                        Manage stories
                    </Link>
                </div>

                {loading && <div className="py-16 text-center text-sm text-gray-500">Loading stats...</div>}

                {!loading && (
                    <>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-8">
                            <div className="border border-gray-200 rounded-md p-5">
                                <p className="text-xs uppercase tracking-wide text-[#6b6b6b]">Total views</p>
                                <p className="text-3xl font-bold text-[#242424] mt-2">{formatNum(summary.totalViews)}</p>
                            </div>
                            <div className="border border-gray-200 rounded-md p-5">
                                <p className="text-xs uppercase tracking-wide text-[#6b6b6b]">Total claps</p>
                                <p className="text-3xl font-bold text-[#242424] mt-2">{formatNum(summary.totalLikes)}</p>
                            </div>
                            <div className="border border-gray-200 rounded-md p-5">
                                <p className="text-xs uppercase tracking-wide text-[#6b6b6b]">Responses</p>
                                <p className="text-3xl font-bold text-[#242424] mt-2">{formatNum(summary.totalComments)}</p>
                            </div>
                            <div className="border border-gray-200 rounded-md p-5">
                                <p className="text-xs uppercase tracking-wide text-[#6b6b6b]">Followers</p>
                                <p className="text-3xl font-bold text-[#242424] mt-2">{formatNum(summary.totalFollowers)}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-6 text-sm text-[#6b6b6b] mb-4">
                            <span><strong className="text-[#242424]">{summary.totalPublished || 0}</strong> published</span>
                            <span><strong className="text-[#242424]">{summary.totalDrafts || 0}</strong> drafts</span>
                        </div>

                        {stories.length > 0 && (() => {
                            const maxViews = Math.max(1, ...stories.map((s) => s.metadata?.totalViews || 0));
                            return (
                                <div className="border border-gray-200 rounded-md p-5 mb-8">
                                    <h2 className="text-sm font-semibold text-[#242424] mb-4">Views by story</h2>
                                    <div className="flex flex-col gap-3">
                                        {stories.slice(0, 8).map((s) => {
                                            const views = s.metadata?.totalViews || 0;
                                            const widthPct = Math.max(2, (views / maxViews) * 100);
                                            return (
                                                <div key={s.blogId} className="flex items-center gap-3 text-sm">
                                                    <Link to={`/p/${s.blogId}`} className="w-44 sm:w-64 flex-none truncate text-[#242424] hover:underline">
                                                        {s.title}
                                                    </Link>
                                                    <div className="flex-1 h-4 bg-gray-100 rounded-sm overflow-hidden">
                                                        <div className="h-full bg-[#1a8917]" style={{ width: `${widthPct}%` }} />
                                                    </div>
                                                    <span className="w-12 text-right text-xs text-[#6b6b6b]">{formatNum(views)}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })()}

                        <div className="border border-gray-200 rounded-md overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-gray-200 bg-[#f9f9f9] text-xs uppercase tracking-wide text-[#6b6b6b]">
                                        <th className="py-3 px-4 font-medium">Story</th>
                                        <th className="py-3 px-4 font-medium">Status</th>
                                        <th className="py-3 px-4 font-medium text-right">Views</th>
                                        <th className="py-3 px-4 font-medium text-right">Claps</th>
                                        <th className="py-3 px-4 font-medium text-right">Comments</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {stories.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="py-12 text-center text-sm text-gray-500">
                                                No stories yet. <Link to="/editor" className="text-[#1a8917] hover:underline">Write your first story</Link>.
                                            </td>
                                        </tr>
                                    )}
                                    {stories.map((s) => (
                                        <tr key={s.blogId} className="border-b last:border-b-0 border-gray-100 hover:bg-gray-50">
                                            <td className="py-3.5 px-4">
                                                <Link to={`/p/${s.blogId}`} className="font-medium text-sm text-[#242424] hover:underline line-clamp-1">
                                                    {s.title}
                                                </Link>
                                                <p className="text-xs text-[#6b6b6b] mt-0.5">
                                                    {new Date(s.publishedAt).toDateString().split(" ").slice(1).join(" ")}
                                                </p>
                                            </td>
                                            <td className="py-3.5 px-4">
                                                <span className={`text-xs px-2.5 py-0.5 rounded-full capitalize ${
                                                    s.status === "draft"
                                                        ? "bg-yellow-50 text-yellow-800 border border-yellow-200"
                                                        : "bg-green-50 text-green-800 border border-green-200"
                                                }`}>
                                                    {s.status || "published"}
                                                </span>
                                            </td>
                                            <td className="py-3.5 px-4 text-sm text-right text-[#242424]">{formatNum(s.metadata?.totalViews)}</td>
                                            <td className="py-3.5 px-4 text-sm text-right text-[#242424]">{formatNum(s.metadata?.totalLikes)}</td>
                                            <td className="py-3.5 px-4 text-sm text-right text-[#242424]">{formatNum(s.metadata?.totalComments)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default StatsPage;
