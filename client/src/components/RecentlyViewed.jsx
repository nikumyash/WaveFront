import { useEffect, useState } from "react"
import { customAxios } from "../utils/axios";
import notify from "react-hot-toast";
import { Link } from "react-router-dom";
import timeSetter from "./../utils/time";

// eslint-disable-next-line react/prop-types
const RecentlyViewed = () => {
  const timeAgo = new timeSetter('en-US')
   const [blogs,setBlogs]= useState();
   useEffect(()=>{
    customAxios.get("/blog/recent?limit=3").then(res=>{
        setBlogs(res.data.blogs);
    }).catch(()=>{
        notify("Something went wrong");
    })
   },[])
  return (
    <div className="w-full">
      <h2 className="font-semibold text-sm tracking-wide text-[#242424] mb-4">Recently Viewed</h2>
        {blogs && blogs.length===0 && <div className="w-full text-sm text-gray-500">No stories yet.</div>}
        {blogs && blogs.map((blog,i)=>(
            <div key={i} className="w-full mb-5 flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <Link to={"/u/"+blog.author.username} className="h-5 w-5 rounded-full bg-gray-200 text-gray-600 text-[10px] font-medium flex items-center justify-center overflow-hidden flex-none">
                    {blog.author.profileImg ? <img src={blog.author.profileImg} alt={blog.author.name} className="h-full w-full object-cover"/> : blog.author.name?.[0]?.toUpperCase()}
                  </Link>
                  <Link to={"/u/"+blog.author.username} className="text-xs text-[#242424] line-clamp-1">{blog.author.name}</Link>
                </div>
                <Link to={"/p/"+blog.blogId} className="text-[15px] font-bold text-[#242424] leading-snug line-clamp-2 hover:text-black">{blog.title}</Link>
                <p className="text-gray-500 text-xs">{timeAgo.format(new Date(blog.publishedAt))}</p>
            </div>
        ))}
    </div>
  )
}

export default RecentlyViewed