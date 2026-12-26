import {useSelector, useDispatch} from "react-redux";
import BlogCard from "../components/BlogCard";
import TabSwitch from "../components/TabSwitch";
import { useEffect, useState } from "react";
import { customAxios } from "../utils/axios";
import notify from "react-hot-toast";
import { useSearchParams } from "react-router-dom";
import PopularBlog from "../components/PopularBlog";
import RecentlyViewed from "../components/RecentlyViewed";
import RecommendedTopics from "../components/RecommendedTopics";
import WhoToFollow from "../components/WhoToFollow";
import FeaturedPublications from "../components/FeaturedPublications";
import { setSignupModal } from "../slice/modalSlice";

const HomePage = () => {
  const dispatch = useDispatch();
  const isLoggedIn = useSelector(state=>state?.user?.user);
  const topics = useSelector(state=>state?.user?.user?.followedTopics) || [];
  const [sp] = useSearchParams();
  const [blogs,setBlogs] = useState([]);
  const [needFetching,setNeedFetching] = useState(false);
  const [end,setEnd] = useState(false);

  const feed = sp.get("feed") || "";
  const topic = sp.get("topic") || "";
  const isFollowingFeed = feed === "following" && Boolean(isLoggedIn);

  useEffect(()=>{
    setEnd(false);
    setNeedFetching(false);
    const url = isFollowingFeed
      ? "/blog/following?offset=0"
      : "/blog?topic=" + encodeURIComponent(topic);
    customAxios.get(url).then(res=>{
      const list = res?.data?.blogs || [];
      if(list.length < 8){
        setEnd(true);
      }
      setBlogs(list);
    }).catch(()=>{
      notify("Something went wrong. Please reload the page. If the problem persists contact us.");
    });
  },[topic, isFollowingFeed, isLoggedIn]);

  useEffect(()=>{
    if(needFetching && !end){
      const url = isFollowingFeed
        ? "/blog/following?offset=" + blogs.length
        : "/blog?topic=" + encodeURIComponent(topic) + "&offset=" + blogs.length;
      customAxios.get(url).then(res=>{
        const list = res?.data?.blogs || [];
        if(list.length < 8){
          setEnd(true);
        }
        setBlogs(prev=>[...prev,...list]);
        setNeedFetching(false);
      }).catch(()=>{
        notify("Something went wrong. Please reload the page. If the problem persists contact us.");
      });
    }
  },[needFetching, topic, isFollowingFeed, blogs.length, end])

  useEffect(()=>{
    const onScroll = ()=>{
      if(window.innerHeight+window.scrollY>=window.document.body.offsetHeight-10){
        setNeedFetching(true);
      }
    }
    window.addEventListener("scroll",onScroll);
    return ()=>window.removeEventListener("scroll",onScroll);
  },[])

  const tabItems = isLoggedIn
    ? ["Home", "Following", ...topics.map((e)=>e.name)]
    : ["Home", ...topics.map((e)=>e.name)];

  return (
    <div className="w-full min-h-screen bg-white">
      {!isLoggedIn && (
        <section className="w-full bg-[#f7f4ed] border-b border-[#242424] overflow-hidden">
          <div className="mx-auto max-w-7xl px-6 lg:px-12 py-16 sm:py-24 flex items-center justify-between gap-12">
            <div className="flex flex-col items-start max-w-2xl">
              <h1 className="font-serif text-5xl sm:text-[78px] leading-[1.02] tracking-tight text-[#242424]">
                Human<br />stories &amp; ideas
              </h1>
              <p className="mt-6 text-lg sm:text-xl text-[#242424] max-w-md leading-relaxed">
                A place to read, write, and deepen your understanding.
              </p>
              <button
                onClick={()=>dispatch(setSignupModal({isOpen:true,data:null}))}
                className="mt-9 bg-[#191919] text-white text-base font-medium rounded-full px-9 py-2.5 hover:bg-black"
              >
                Start reading
              </button>
            </div>
            <div className="hidden lg:flex flex-col items-end gap-4 select-none opacity-80 pr-4">
              <div className="font-serif text-6xl text-[#242424]/15 tracking-widest">READ · WRITE</div>
              <div className="font-serif text-5xl italic text-[#1a8917]/30">deeply</div>
              <div className="font-serif text-4xl text-[#242424]/15 tracking-wider">SHARE IDEAS</div>
            </div>
          </div>
        </section>
      )}

      <section className="flex mx-auto max-w-7xl min-h-screen justify-between">
          <div className="w-full flex justify-center flex-1 px-4 sm:px-6 lg:px-12">
            <div className="w-full max-w-[728px]">
              <TabSwitch topics={tabItems}/>
              <div className="w-full mb-10">
                {blogs && blogs.map((blog,i)=>(
                  <BlogCard
                    key={blog.blogId || i}
                    publishedAt={blog.publishedAt}
                    blogId={blog.blogId}
                    title={blog.title}
                    authorUsername={blog?.author?.username}
                    topics={blog.topics}
                    previewImg={blog.previewImg}
                    profileImg={blog.author.profileImg}
                    authorName={blog.author.name}
                    subtitle={blog.subtitle}
                    metadata={blog.metadata}
                    isBookmarked={blog.isBookmarked}
                  />
                ))}
                {blogs && blogs.length==0 && (
                  <div className="py-16 text-base text-gray-500 text-center">
                    {isFollowingFeed
                      ? "Follow authors from \"Who to follow\" to see their stories here."
                      : "No stories published yet."}
                  </div>
                )}
                {!end && <div className="flex w-full my-8 justify-center items-center"> 
                <svg aria-hidden="true" className="w-7 h-7 text-gray-200 animate-spin fill-[#242424]" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/>
                      <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill"/>
                </svg></div>}             
              </div>
            </div>
          </div>
          <aside className="w-[348px] max-lg:hidden border-l border-gray-200 flex-none px-8">
            <div className="sticky top-14 pt-8 pb-6 flex flex-col gap-8">
              <PopularBlog/>
              <FeaturedPublications/>
              <RecommendedTopics/>
              <WhoToFollow/>
              {isLoggedIn && <RecentlyViewed/>}
              <p className="text-xs text-gray-400 pt-4 border-t border-gray-100">Made by Yash Nikum</p>
            </div>
          </aside>
      </section>
    </div>
  )
}

export default HomePage
