import { useEffect,useState } from "react";
import {useLocation,useNavigate} from "react-router-dom"

// eslint-disable-next-line react/prop-types
const TabSwitch = ({topics}) => {
    const navigateTo = useNavigate();
    const location = useLocation();
    const [lt,setlt] = useState("");
    useEffect(()=>{
        setlt(location);
    },[location])
    return (
    <>
    <div className="flex gap-6 mt-6 w-full text-sm border-b border-gray-200 overflow-x-auto">
        {/* eslint-disable-next-line react/prop-types */}
        {topics.map((e,i)=>{
          if(e==="Home") {
            const active = lt.pathname==="/" && lt.search==="";
            return (<div key={i} className={`pb-3 whitespace-nowrap cursor-pointer ${active ? "text-[#242424] font-medium border-b-2 border-[#242424]" : "text-gray-500 hover:text-[#242424]"}`} onClick={()=>navigateTo("/")}>For you</div>);
          }
          if(e==="Following") {
            const active = lt.search==="?feed=following";
            return (<div key={i} className={`pb-3 whitespace-nowrap cursor-pointer ${active ? "text-[#242424] font-medium border-b-2 border-[#242424]" : "text-gray-500 hover:text-[#242424]"}`} onClick={()=>navigateTo("/?feed=following")}>Following</div>);
          }
          const active = lt.search==="?topic="+encodeURIComponent(e) || lt.search==="?topic="+e;
          return (<div key={i} className={`pb-3 whitespace-nowrap capitalize cursor-pointer ${active ? "text-[#242424] font-medium border-b-2 border-[#242424]" : "text-gray-500 hover:text-[#242424]"}`} onClick={()=>navigateTo("/?topic="+encodeURIComponent(e))}>{e}</div>);
        })}
    </div>
    </>
  )
}

export default TabSwitch
