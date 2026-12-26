import { useEffect, useState } from "react"
import { customAxios } from "../utils/axios";
import notify from "react-hot-toast";
import { Link } from "react-router-dom";
import timeSetter from "./../utils/time";

const formatViews = (num) => {
  if (!num) return "0";
  if (num >= 1000) return `${(num / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(num);
};

// eslint-disable-next-line react/prop-types
const PopularBlog = () => {
  const timeAgo = new timeSetter('en-US')
   const [blogs,setBlogs]= useState();
   useEffect(()=>{
    customAxios.get("/blog/popular?limit=3").then(res=>{
        setBlogs(res.data.blogs);
    }).catch(()=>{
        notify("Something went wrong");
    })
   },[])
  return (
    <div className="w-full">
      <h2 className="font-semibold text-[15px] text-[#242424] mb-4">Popular Stories</h2>
        {blogs && blogs.length===0 && <div className="w-full text-sm text-gray-500">No stories yet.</div>}
        {blogs && blogs.map((blog,i)=>(
            <div key={blog.blogId || i} className="w-full mb-5 flex gap-3.5 items-start">
                <span className="text-2xl font-bold text-gray-200 leading-none select-none w-7 flex-none">
                  0{i + 1}
                </span>
                <div className="flex flex-col gap-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Link to={"/u/"+blog.author.username} className="h-5 w-5 rounded-full bg-gray-200 text-gray-600 text-[10px] font-medium flex items-center justify-center overflow-hidden flex-none">
                      {blog.author.profileImg ? <img src={blog.author.profileImg} alt={blog.author.name} className="h-full w-full object-cover"/> : blog.author.name?.[0]?.toUpperCase()}
                    </Link>
                    <Link to={"/u/"+blog.author.username} className="text-xs font-medium text-[#242424] line-clamp-1 hover:underline">{blog.author.name}</Link>
                  </div>
                  <Link to={"/p/"+blog.blogId} className="text-[15px] font-bold text-[#242424] leading-snug line-clamp-2 hover:text-black">{blog.title}</Link>
                  <p className="text-[#6b6b6b] text-xs">
                    {timeAgo.format(new Date(blog.publishedAt))}
                    {blog.metadata?.totalViews > 0 && ` · ${formatViews(blog.metadata.totalViews)} views`}
                  </p>
                </div>
            </div>
        ))}
        <Link to={"/popular"} className="text-[#1a8917] text-xs font-medium hover:underline">See the full list</Link>
    </div>
  )
}

export default PopularBlog
