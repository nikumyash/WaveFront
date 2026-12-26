import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import ProfileInfo from "../components/ProfileInfo";
import ProfileBlog from "../components/ProfileBlog";
import AboutSection from "../components/AboutSection";
import { customAxios } from "../utils/axios";
import notify from "react-hot-toast";

const ProfilePage = () => {
    const { slug } = useParams();
    const lt = useLocation();
    const navigateTo = useNavigate();
    const [profileInfo, setProfileInfo] = useState(null);

    useEffect(() => {
        customAxios.get("/user/" + slug)
            .then((res) => {
                setProfileInfo(res?.data);
            })
            .catch(() => {
                notify("Could not load profile.");
                navigateTo("/notfound");
            });
    }, [slug, navigateTo]);

    const user = profileInfo?.user;
    const publications = user?.publications || [];
    const isHome = lt.pathname === `/u/${slug}`;
    const isPublications = lt.pathname === `/u/${slug}/publications`;
    const isAbout = lt.pathname === `/u/${slug}/about`;

    return (
        <section className="flex w-full mx-auto max-w-7xl min-h-screen justify-between bg-white">
            <div className="w-full flex justify-center flex-1 px-4 sm:px-6 lg:px-12">
                <div className="w-full max-w-[728px]">
                    {/* Header */}
                    <div className="pt-10 pb-6 flex items-center gap-4">
                        <div className="h-16 w-16 lg:hidden bg-gray-200 text-gray-600 text-xl font-semibold flex items-center justify-center overflow-hidden rounded-full flex-none">
                            {user?.profileImg
                                ? <img className="w-full h-full object-cover" src={user.profileImg} alt={user.name} />
                                : user?.name?.[0]?.toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#242424] truncate">
                                {user?.name || slug}
                            </h1>
                            {user?.username && (
                                <p className="text-sm text-[#6b6b6b] mt-0.5 lg:hidden">
                                    @{user.username} · {user.totalFollowers || 0} followers
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-6 text-sm border-b border-gray-200 overflow-x-auto">
                        <button
                            type="button"
                            onClick={() => navigateTo(`/u/${slug}`)}
                            className={`pb-3 whitespace-nowrap ${isHome ? "text-[#242424] font-medium border-b-2 border-[#242424]" : "text-gray-500 hover:text-[#242424]"}`}
                        >
                            Home
                        </button>
                        <button
                            type="button"
                            onClick={() => navigateTo(`/u/${slug}/publications`)}
                            className={`pb-3 whitespace-nowrap ${isPublications ? "text-[#242424] font-medium border-b-2 border-[#242424]" : "text-gray-500 hover:text-[#242424]"}`}
                        >
                            Publications {publications.length > 0 ? `(${publications.length})` : ""}
                        </button>
                        <button
                            type="button"
                            onClick={() => navigateTo(`/u/${slug}/about`)}
                            className={`pb-3 whitespace-nowrap ${isAbout ? "text-[#242424] font-medium border-b-2 border-[#242424]" : "text-gray-500 hover:text-[#242424]"}`}
                        >
                            About
                        </button>
                    </div>

                    {/* Tab content */}
                    {isHome && <ProfileBlog />}

                    {isPublications && (
                        <div className="my-4">
                            {publications.length === 0 ? (
                                <div className="py-16 text-center">
                                    <p className="text-base text-[#242424] font-medium">No publications yet</p>
                                    <p className="text-sm text-[#6b6b6b] mt-1">
                                        {profileInfo?.isSelf
                                            ? "Create a publication or multi-part series to organize your stories."
                                            : "This author hasn't created any publications yet."}
                                    </p>
                                    {profileInfo?.isSelf && (
                                        <Link to="/series" className="inline-block mt-5 bg-[#1a8917] text-white text-sm font-medium rounded-full px-5 py-2 hover:bg-[#156d12]">
                                            Create publication
                                        </Link>
                                    )}
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-200">
                                    {publications.map((pub) => (
                                        <Link
                                            key={pub.slug}
                                            to={`/series/${pub.slug}`}
                                            className="py-6 flex items-baseline justify-between gap-6 group"
                                        >
                                            <div className="min-w-0">
                                                <h3 className="font-serif text-xl font-bold text-[#242424] group-hover:underline">
                                                    {pub.title}
                                                </h3>
                                                {pub.description && (
                                                    <p className="text-[15px] text-[#6b6b6b] mt-1 leading-relaxed">{pub.description}</p>
                                                )}
                                            </div>
                                            <span className="text-xs text-[#6b6b6b] whitespace-nowrap flex-none">
                                                {pub.partsCount} {pub.partsCount === 1 ? "part" : "parts"}
                                            </span>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {isAbout && user && (
                        <AboutSection
                            isSelf={profileInfo?.isSelf}
                            user={user}
                        />
                    )}
                </div>
            </div>

            {/* Right sidebar */}
            <aside className="w-[348px] max-lg:hidden border-l border-gray-200 flex-none px-8">
                <div className="sticky top-14 pt-10 pb-6 flex flex-col gap-6">
                    {profileInfo && (
                        <ProfileInfo
                            user={profileInfo.user}
                            setProfileInfo={setProfileInfo}
                            username={profileInfo.user.username}
                            totalFollowers={profileInfo.user.totalFollowers}
                            isFollowed={profileInfo.isFollowed}
                            isSelf={profileInfo.isSelf}
                        />
                    )}
                    <p className="text-xs text-gray-400 pt-4 border-t border-gray-100">Made by Yash Nikum</p>
                </div>
            </aside>
        </section>
    );
};

export default ProfilePage;
