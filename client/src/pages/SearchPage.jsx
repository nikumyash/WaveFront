import {useSearchParams} from "react-router-dom"
import BlogsDisplay from "../components/BlogsDisplay";
import UserDisplay from "../components/UserDisplay";
import TopicDisplay from "../components/TopicDisplay";
import BlogMatching from "../components/BlogMatching";
import TopicMatching from "../components/TopicMatching";
import PeopleMatching from "../components/PeopleMatching";

const SearchPage = () => {
  const [searchQuery,setSearchQuery] = useSearchParams();
  const rawQuery = searchQuery.get("q") || "";
  const query = decodeURIComponent(rawQuery);
  const type = searchQuery.get("type") || "";
  return (
    <section className="flex w-full mx-auto max-w-7xl min-h-screen justify-between">
      <div className="w-full flex justify-center flex-1 px-4 sm:px-6 lg:px-12">
        <div className="w-full max-w-[728px]">
          <div className="my-8 w-full flex flex-wrap items-baseline gap-2.5">
              <h1 className="text-3xl sm:text-4xl text-gray-400 font-semibold">Results for</h1>
              <h1 className="text-3xl sm:text-4xl text-[#242424] font-bold break-words">{query}</h1>
          </div>
          <div className="flex gap-6 mt-6 w-full text-sm border-b border-gray-200">  
            <div className={`pb-3 capitalize cursor-pointer ${type===""?"text-[#242424] font-medium border-b-2 border-[#242424]":"text-gray-500 hover:text-[#242424]"} `} onClick={()=>setSearchQuery({type:"",q:rawQuery})} >Stories</div>
            <div className={`pb-3 capitalize cursor-pointer ${type==="users"?"text-[#242424] font-medium border-b-2 border-[#242424]":"text-gray-500 hover:text-[#242424]"} `} onClick={()=>setSearchQuery({type:"users",q:rawQuery})} >People</div>
            <div className={`pb-3 capitalize cursor-pointer ${type==="topics"?"text-[#242424] font-medium border-b-2 border-[#242424]":"text-gray-500 hover:text-[#242424]"} `} onClick={()=>setSearchQuery({type:"topics",q:rawQuery})} >Topics</div>
          </div>
          {type==="" && <BlogsDisplay q={rawQuery}/>}
          {type==="users" && <UserDisplay q={rawQuery}/>}
          {type==="topics" && <TopicDisplay q={rawQuery}/>}
        </div>
      </div>
      <aside className="w-[348px] max-lg:hidden border-l border-gray-200 flex-none px-8">
        <div className="sticky top-14 pt-8 pb-6 flex flex-col gap-8">
          {type!=="" && <BlogMatching q={rawQuery}/>}
          {type!=="topics" && <TopicMatching q={rawQuery}/>}
          {type!=="users" && <PeopleMatching q={rawQuery}/>}
          <p className="text-xs text-gray-400 pt-4 border-t border-gray-100">Made by Yash Nikum</p>
        </div>
      </aside>
    </section>
  )
}

export default SearchPage
