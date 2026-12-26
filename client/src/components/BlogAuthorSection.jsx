import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { customAxios } from "../utils/axios";
import notify from "react-hot-toast";

const BlogAuthorSection = () => {
    const { slug } = useParams();
    const navigateTo = useNavigate();
    const [data, setData] = useState(null);

    useEffect(() => {
        customAxios.get("/blog/" + slug + "/suggested")
            .then((res) => setData(res?.data))
            .catch(() => notify("Something went wrong."));
    }, [slug]);

    const author = data?.author;
    const blogs = data?.blogs || [];

    if (!author) return null;

    return (
        <section className="w-full bg-[#f9f9f9] border-t border-gray-200 py-14 px-4 sm:px-6">
            <div className="w-full mx-auto max-w-[680px]">
                {/* Author header */}
                <div className="flex items-start justify-between gap-4 pb-10 border-b border-gray-200">
                    <div className="flex flex-col gap-3 min-w-0">
                        <Link
                            to={`/u/${author.username}`}
                            className="h-16 w-16 rounded-full bg-gray-200 text-gray-600 text-xl font-semibold flex items-center justify-center overflow-hidden flex-none"
                        >
                            {author.profileImg ? (
                                <img src={author.profileImg} alt={author.name} className="h-full w-full object-cover" />
                            ) : (
                                author.name?.[0]?.toUpperCase()
                            )}
                        </Link>
                        <div>
                            <Link
                                to={`/u/${author.username}`}
                                className="text-xl sm:text-2xl font-bold text-[#242424] hover:underline tracking-tight"
                            >
                                Written by {author.name}
                            </Link>
                            <p className="text-sm text-[#6b6b6b] mt-0.5">@{author.username}</p>
                        </div>
                        {author.bio && (
                            <p className="text-sm sm:text-[15px] text-[#6b6b6b] leading-relaxed max-w-lg">
                                {author.bio}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={() => navigateTo(`/u/${author.username}`)}
                        className="flex-none whitespace-nowrap px-4 py-1.5 text-sm font-medium text-[#242424] border border-[#242424] rounded-full hover:bg-[#242424] hover:text-white"
                    >
                        Visit profile
                    </button>
                </div>

                {/* More from author */}
                {blogs.length > 0 && (
                    <div className="pt-10">
                        <h3 className="text-sm font-semibold text-[#242424] mb-6">
                            More from {author.name}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-10">
                            {blogs.map((blog) => (
                                <article
                                    key={blog.blogId}
                                    onClick={() => navigateTo(`/p/${blog.blogId}`)}
                                    className="cursor-pointer group flex flex-col"
                                >
                                    {blog.previewImg && (
                                        <div className="aspect-[16/10] w-full overflow-hidden rounded-sm bg-gray-200 mb-3">
                                            <img
                                                src={blog.previewImg}
                                                alt={blog.title}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                    )}
                                    <h4 className="font-bold text-[17px] leading-snug text-[#242424] group-hover:underline line-clamp-2">
                                        {blog.title}
                                    </h4>
                                    {blog.subtitle && (
                                        <p className="text-sm font-serif text-[#6b6b6b] line-clamp-2 mt-1 leading-relaxed">
                                            {blog.subtitle}
                                        </p>
                                    )}
                                    <div className="flex items-center gap-3 mt-2.5 text-xs text-[#6b6b6b]">
                                        <span>{new Date(blog.publishedAt).toDateString().split(" ").slice(1).join(" ")}</span>
                                        {blog.metadata?.totalLikes > 0 && (
                                            <span>· {blog.metadata.totalLikes} claps</span>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                )}

                <div className="mt-10 pt-8 border-t border-gray-200">
                    <button
                        type="button"
                        onClick={() => navigateTo(`/u/${author.username}`)}
                        className="text-sm font-medium text-[#242424] border border-gray-300 hover:border-[#242424] rounded-full px-5 py-2"
                    >
                        See all from {author.name}
                    </button>
                </div>
            </div>
        </section>
    );
};

export default BlogAuthorSection;
