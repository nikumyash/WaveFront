/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";

const formatNum = (n = 0) => (n || 0).toLocaleString("en-US");

const AboutSection = ({ isSelf, user }) => {
    const {
        bio,
        email,
        username,
        joinedAt,
        totalStories = 0,
        totalViews = 0,
        totalLikes = 0,
        totalFollowers = 0,
        totalFollowing = 0,
        topics = [],
        publications = [],
    } = user || {};

    return (
        <div className="w-full py-10 flex flex-col">
            {/* Bio (open editorial, no box) */}
            <div className="pb-8 border-b border-gray-200">
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs uppercase tracking-wider font-semibold text-[#6b6b6b]">Bio</h3>
                    {isSelf && (
                        <Link to="/me/settings" className="text-xs font-medium text-[#1a8917] hover:underline">
                            Edit
                        </Link>
                    )}
                </div>
                {bio ? (
                    <p className="font-serif text-xl text-[#242424] leading-relaxed">{bio}</p>
                ) : (
                    <p className="text-sm text-[#6b6b6b]">
                        {isSelf
                            ? "Add a short bio in your settings so readers can get to know you."
                            : "This author hasn't added a bio yet."}
                    </p>
                )}
            </div>

            {/* Clean inline highlights (typographic, no boxes) */}
            <div className="py-8 border-b border-gray-200">
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-y-6 gap-x-4">
                    <div>
                        <p className="text-2xl font-bold text-[#242424]">{formatNum(totalStories)}</p>
                        <p className="text-xs text-[#6b6b6b] mt-0.5">Stories</p>
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-[#242424]">{formatNum(totalViews)}</p>
                        <p className="text-xs text-[#6b6b6b] mt-0.5">Views</p>
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-[#242424]">{formatNum(totalLikes)}</p>
                        <p className="text-xs text-[#6b6b6b] mt-0.5">Claps</p>
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-[#242424]">{formatNum(totalFollowers)}</p>
                        <p className="text-xs text-[#6b6b6b] mt-0.5">Followers</p>
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-[#242424]">{formatNum(totalFollowing)}</p>
                        <p className="text-xs text-[#6b6b6b] mt-0.5">Following</p>
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-[#242424]">{formatNum(publications.length)}</p>
                        <p className="text-xs text-[#6b6b6b] mt-0.5">Publications</p>
                    </div>
                </div>
            </div>

            {/* Topics written about */}
            {topics.length > 0 && (
                <div className="py-8 border-b border-gray-200">
                    <h3 className="text-xs uppercase tracking-wider font-semibold text-[#6b6b6b] mb-4">
                        Writes about
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {topics.map((t) => (
                            <Link
                                key={t}
                                to={`/topic/${encodeURIComponent(t)}`}
                                className="text-sm px-3.5 py-1.5 rounded-full bg-[#f2f2f2] hover:bg-gray-200 text-[#242424]"
                            >
                                {t}
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {/* Publications list (flat hairline rows) */}
            {publications.length > 0 && (
                <div className="py-8 border-b border-gray-200">
                    <h3 className="text-xs uppercase tracking-wider font-semibold text-[#6b6b6b] mb-2">
                        Publications
                    </h3>
                    <div className="divide-y divide-gray-100">
                        {publications.map((pub) => (
                            <Link
                                key={pub.slug}
                                to={`/series/${pub.slug}`}
                                className="py-4 flex items-baseline justify-between gap-4 group"
                            >
                                <div className="min-w-0">
                                    <p className="font-serif text-lg font-bold text-[#242424] group-hover:underline">
                                        {pub.title}
                                    </p>
                                    {pub.description && (
                                        <p className="text-sm text-[#6b6b6b] mt-0.5 line-clamp-2">{pub.description}</p>
                                    )}
                                </div>
                                <span className="text-xs text-[#6b6b6b] whitespace-nowrap flex-none">
                                    {pub.partsCount} {pub.partsCount === 1 ? "part" : "parts"}
                                </span>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {/* Member metadata */}
            <div className="py-8 flex flex-wrap gap-x-8 gap-y-2 text-sm text-[#6b6b6b]">
                <span>Wavefront member since <span className="text-[#242424]">{joinedAt ? new Date(joinedAt).toDateString().split(" ").slice(1).join(" ") : "—"}</span></span>
                <span>@{username}</span>
                {email && <span>{email}</span>}
            </div>
        </div>
    );
};

export default AboutSection;
