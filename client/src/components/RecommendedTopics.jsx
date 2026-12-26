import { useEffect,useState} from "react";
import { customAxios } from "../utils/axios";
import notify from "react-hot-toast";
import {useNavigate} from "react-router-dom";
 
const RecommendedTopics = () => {
  const [topic,setTopic] = useState([]);
  const navigateTo = useNavigate();
  useEffect(()=>{
    customAxios.get("/topic/top").then(res=>{
      setTopic(res?.data?.topics);
    }).catch(()=>{
      notify("Some thing went wrong. Please reload the page. If the problem persists contact us");
    })
  },[])
  return (
    <>
      {topic && topic.length > 0 && <div className="w-full">
          <h2 className="text-[15px] font-semibold text-[#242424] mb-3.5">Recommended topics</h2>
          <div className="flex flex-wrap gap-2">
            {topic.map((t,i)=>(
              <button
                key={i}
                onClick={()=>navigateTo("/?topic="+encodeURIComponent(t?.name))}
                className="text-sm text-[#242424] px-3.5 py-1.5 bg-[#f2f2f2] hover:bg-gray-200 rounded-full"
              >
                {t?.name}
              </button>
            ))}
          </div>
      </div>}
    </>
  )
}

export default RecommendedTopics
