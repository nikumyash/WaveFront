/* eslint-disable react/prop-types */
import * as Popover from '@radix-ui/react-popover';
import {useNavigate} from "react-router-dom";
import notify from "react-hot-toast";
import { customAxios } from '../utils/axios';

const ShareBlogPopover = ({isEditable,blogId}) => {
    const navigateTo = useNavigate();
    const handleDelete = ()=>{
        customAxios.post("/blog/"+blogId+"/delete").then(()=>{
            notify("Story deleted");
            navigateTo("/");
        }).catch(()=>{
            notify("Something went wrong.");
        })
    }
    const handleCopy = ()=>{
        const url = `${window.location.origin}/p/${blogId}`;
        navigator.clipboard.writeText(url);
        notify("Link copied");
    }
    return (
    <Popover.Root>
        <Popover.Trigger asChild>
            <button type="button" className="p-1.5 rounded-full text-gray-500 hover:text-[#242424] hover:bg-gray-100">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                </svg>
            </button>
        </Popover.Trigger>
        <Popover.Portal>
        <Popover.Content align='end' sideOffset={6} className='min-w-[168px] py-1.5 border z-50 border-gray-200 bg-white shadow-lg rounded-md'>
            {isEditable && (
                <button
                    type="button"
                    onClick={()=>navigateTo(`/p/${blogId}/edit`)}
                    className='w-full text-left whitespace-nowrap px-4 py-2 text-sm text-[#242424] hover:bg-gray-50'
                >
                    Edit story
                </button>
            )}
            <button
                type="button"
                onClick={handleCopy}
                className='w-full text-left whitespace-nowrap px-4 py-2 text-sm text-[#242424] hover:bg-gray-50'
            >
                Copy link
            </button>
            {isEditable && (
                <>
                    <div className="my-1 border-t border-gray-100" />
                    <button
                        type="button"
                        onClick={handleDelete}
                        className='w-full text-left whitespace-nowrap px-4 py-2 text-sm text-red-600 hover:bg-red-50'
                    >
                        Delete story
                    </button>
                </>
            )}
        </Popover.Content>
        </Popover.Portal>
    </Popover.Root>
  )
}

export default ShareBlogPopover
