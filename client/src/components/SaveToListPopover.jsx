import { useEffect, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { useDispatch, useSelector } from "react-redux";
import notify from "react-hot-toast";
import { customAxios } from "../utils/axios";
import { setSigninModal } from "../slice/modalSlice";

// eslint-disable-next-line react/prop-types
const SaveToListPopover = ({ blogId }) => {
    const dispatch = useDispatch();
    const curUser = useSelector((state) => state?.user?.user);
    const [open, setOpen] = useState(false);
    const [lists, setLists] = useState([]);
    const [newName, setNewName] = useState("");

    useEffect(() => {
        if (open && curUser) {
            customAxios.get("/lists").then((res) => {
                setLists(res?.data?.lists || []);
            }).catch(() => {});
        }
    }, [open, curUser]);

    const handleOpenChange = (next) => {
        if (next && !curUser) {
            dispatch(setSigninModal({ isOpen: true, data: null }));
            return;
        }
        setOpen(next);
    };

    const handleToggle = async (listId) => {
        try {
            const res = await customAxios.post(`/lists/${listId}/toggle`, { blogId });
            notify(res.data.added ? "Added to list" : "Removed from list");
            const refreshed = await customAxios.get("/lists");
            setLists(refreshed?.data?.lists || []);
        } catch {
            notify("Could not update list");
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        const name = newName.trim();
        if (!name) return;
        try {
            const created = await customAxios.post("/lists", { name });
            const listId = created.data.list._id;
            await customAxios.post(`/lists/${listId}/toggle`, { blogId });
            setNewName("");
            notify(`Saved to "${name}"`);
            const refreshed = await customAxios.get("/lists");
            setLists(refreshed?.data?.lists || []);
        } catch {
            notify("Could not create list");
        }
    };

    return (
        <Popover.Root open={open} onOpenChange={handleOpenChange}>
            <Popover.Trigger asChild>
                <button
                    type="button"
                    title="Add to reading list"
                    className="p-1.5 rounded-full text-gray-500 hover:text-[#242424] hover:bg-gray-100"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 10.5v6m3-3H9m4.06-7.19-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z" />
                    </svg>
                </button>
            </Popover.Trigger>
            <Popover.Portal>
                <Popover.Content align="end" sideOffset={6} className="w-64 p-3 border z-50 border-gray-200 bg-white shadow-lg rounded-md">
                    <p className="text-xs font-semibold text-[#242424] mb-2">Save to reading list</p>
                    <div className="max-h-40 overflow-y-auto flex flex-col gap-1">
                        {lists.length === 0 && (
                            <p className="text-xs text-gray-500 py-2">No custom lists yet.</p>
                        )}
                        {lists.map((list) => {
                            const isInList = (list.blogs || []).some((b) => b.blogId === blogId);
                            return (
                                <button
                                    key={list._id}
                                    type="button"
                                    onClick={() => handleToggle(list._id)}
                                    className="flex items-center justify-between w-full text-left px-2 py-1.5 rounded text-sm hover:bg-gray-50 text-[#242424]"
                                >
                                    <span className="truncate pr-2">{list.name}</span>
                                    <span className={`text-xs ${isInList ? "text-[#1a8917] font-semibold" : "text-gray-400"}`}>
                                        {isInList ? "Saved" : "+"}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    <form onSubmit={handleCreate} className="mt-3 pt-2 border-t border-gray-100 flex gap-1.5">
                        <input
                            type="text"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            placeholder="New list name..."
                            className="flex-1 min-w-0 text-xs border border-gray-300 rounded px-2 py-1.5 outline-none focus:border-[#242424]"
                        />
                        <button
                            type="submit"
                            className="text-xs bg-[#1a8917] text-white px-2.5 py-1.5 rounded hover:bg-[#156d12] whitespace-nowrap"
                        >
                            Create
                        </button>
                    </form>
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
    );
};

export default SaveToListPopover;
