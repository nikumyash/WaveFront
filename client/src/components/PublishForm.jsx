import { useEffect, useState } from "react";
import {useDispatch,useSelector} from "react-redux";
import { resetEditor, setSubtitle } from "../slice/editorSlice";
import TopicInput from "./TopicInput";
import {customAxios} from "./../utils/axios";
import {useNavigate} from "react-router-dom";
import notify from "react-hot-toast";
import PreviewImageSelect from "./PreviewImageSelect";

// eslint-disable-next-line react/prop-types
const PublishForm = ({slug,edit,setOpen}) => {
  const dispatch = useDispatch();
  const editorState = useSelector(state=>state.editor);
  const userName = useSelector(state=>state?.user?.user?.name);
  const navigateTo = useNavigate();
  const [mySeries, setMySeries] = useState([]);
  const [selectedSeries, setSelectedSeries] = useState("");

  useEffect(() => {
    customAxios.get("/series?mine=true").then((res) => {
      setMySeries(res?.data?.series || []);
    }).catch(() => {});
  }, []);

  const handleSubmit = async (status = "published")=>{
    let data = {
      title: editorState.title,
      subtitle: editorState.subtitle || "",
      previewImage: editorState.previewImage,
      content: editorState.content,
      topics: editorState.topics || [],
      status,
    };
    try{
      if(status === "published" && !data?.subtitle?.trim()){
        notify("Please enter a subtitle for your story.");
        return;
      }
      let res;
      if(!edit){
        res = await customAxios.post("/blog/create", data);
      } else {
        res = await customAxios.post("/blog/"+slug+"/edit", data);
      }
      const blogId = res.data.url;
      if (selectedSeries && blogId) {
        await customAxios.post(`/series/${selectedSeries}/add`, { blogId }).catch(() => {});
      }
      dispatch(resetEditor());
      if (status === "draft") {
        notify("Saved to drafts");
        navigateTo("/me/stories");
      } else {
        navigateTo("/p/"+blogId);
      }
    }catch(e){
      notify("Something went wrong");
    }
  };

  return (
    <div className="w-screen flex items-center justify-center h-screen z-50 top-0 fixed overflow-auto bg-white">
        <div className="flex lg:flex-1 flex-col w-[90vw] min-h-[70vh] lg:flex-row items-center justify-center lg:max-w-[1000px] lg:h-[80vh] relative">
          <div className="p-10 flex-1 lg:w-1/2 max-lg:w-full min-h-[60%]">
            <h1 className="font-bold text-lg text-[#242424] mb-3">Story Preview</h1>
            <PreviewImageSelect/>
            <input type="text" maxLength={160} defaultValue={editorState?.subtitle || ""} placeholder="Write a preview subtitle" onChange={(e)=>dispatch(setSubtitle(e.target.value))} className="w-full font-medium pb-1.5 text-sm mt-4 outline-none border-b border-gray-300 focus:border-[#242424]"/>
          </div>
          <div className="p-10 flex-1 lg:w-1/2 max-lg:w-full text-gray-600 min-h-[60%]">
            <div className="text-base my-4">Publishing to: <span className="font-semibold text-[#242424]">{userName}</span></div>
            <div className="text-sm my-4">Add or change topics (up to 5) so readers know what your story is about.</div>
            <TopicInput/>
            <div className="text-xs text-gray-500 my-3">Topics must only contain letters and numbers.</div>

            {mySeries.length > 0 && (
              <div className="my-5">
                <label className="block text-xs font-medium text-[#242424] mb-1.5">
                  Publication / Series (optional)
                </label>
                <select
                  value={selectedSeries}
                  onChange={(e) => setSelectedSeries(e.target.value)}
                  className="w-full text-sm border border-gray-300 rounded-md px-3 py-2 bg-white text-[#242424] outline-none focus:border-[#242424]"
                >
                  <option value="">None (standalone story)</option>
                  {mySeries.map((s) => (
                    <option key={s.slug} value={s.slug}>{s.title}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex items-center gap-3 mt-6">
              <button
                type="button"
                onClick={()=>handleSubmit("published")}
                className="text-sm whitespace-nowrap bg-[#1a8917] text-white font-medium rounded-full px-5 hover:bg-[#156d12] py-2"
              >
                Publish Now
              </button>
              <button
                type="button"
                onClick={()=>handleSubmit("draft")}
                className="text-sm whitespace-nowrap bg-white text-[#242424] border border-gray-300 font-medium rounded-full px-5 hover:bg-gray-50 py-2"
              >
                Save as draft
              </button>
            </div>
          </div>
          <svg xmlns="http://www.w3.org/2000/svg" onClick={()=>setOpen(false)} fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-6 cursor-pointer h-6 absolute right-4 top-4 text-gray-500 hover:text-[#242424]">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </div>
    </div>
  )
}

export default PublishForm
