import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { createPortal } from "react-dom";
import toast from "react-hot-toast";
import { setSigninModal, setSignupModal } from "../slice/modalSlice";
import AvatarPopover from "./AvatarPopover";
import SidebarDrawer from "./SidebarDrawer";
import PublishForm from "./PublishForm";
import { useState } from "react";

// eslint-disable-next-line react/prop-types
const Navbar = ({ editorMode = false, edit = false, slug = null, publishForm = false, setPublishForm = null }) => {
    const navigateTo = useNavigate();
    const [searchVisible, setSearchVisible] = useState(false);
    const [searchValue, setSearchValue] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const user = useSelector((state) => state.user);
    const editorTitle = useSelector((state) => state?.editor?.title);
    const dispatch = useDispatch();

    const handleSearch = () => {
        if (searchValue.trim()) {
            navigateTo("/search?q=" + encodeURIComponent(searchValue.trim()));
        }
    };

    const handlePublishClick = () => {
        if (!editorTitle || !editorTitle.trim()) {
            toast("Please enter a title for your story");
        } else if (setPublishForm) {
            setPublishForm(true);
        }
    };

    return (
        <>
            <SidebarDrawer isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            <header className="z-50 sticky top-0 flex items-center gap-4 sm:gap-5 w-full px-4 sm:px-6 border-b h-14 border-gray-200 bg-white">
                {/* Left: Sidebar toggle + Logo */}
                <div className="flex items-center gap-3 flex-none">
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(true)}
                        aria-label="Open menu"
                        className="p-2 -ml-1 rounded-full text-[#6b6b6b] hover:text-[#242424] hover:bg-gray-100"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="3" y1="6" x2="21" y2="6" />
                            <line x1="3" y1="12" x2="21" y2="12" />
                            <line x1="3" y1="18" x2="21" y2="18" />
                        </svg>
                    </button>
                    <Link to="/" className="flex items-center gap-2 flex-none">
                        <img src="/logo.png" alt="Wavefront" className="w-8 h-8 object-contain" />
                        <span className="font-serif font-bold text-[22px] tracking-tight text-[#242424] hidden sm:inline">
                            Wavefront
                        </span>
                    </Link>
                </div>

                {/* Middle: Draft name (when writing) OR Search pill (normal) */}
                {editorMode ? (
                    <div className="flex items-center gap-2 min-w-0 text-sm text-[#6b6b6b]">
                        <span className="text-gray-300 hidden sm:inline">·</span>
                        <span className="truncate">
                            {editorTitle?.trim() || (edit ? "Editing draft" : "New draft")}
                        </span>
                    </div>
                ) : (
                    <div className="rounded-full sm:flex hidden gap-2.5 items-center w-full max-w-64 bg-[#f9f9f9] border border-gray-100 focus-within:border-gray-300 focus-within:bg-white py-2 px-4">
                        <svg onClick={handleSearch} width="18" height="18" className="text-gray-500 h-4 w-4 cursor-pointer flex-none" viewBox="0 0 24 24" fill="none">
                            <path fillRule="evenodd" clipRule="evenodd" d="M4.1 11.06a6.95 6.95 0 1 1 13.9 0 6.95 6.95 0 0 1-13.9 0zm6.94-8.05a8.05 8.05 0 1 0 5.13 14.26l3.75 3.75a.56.56 0 1 0 .8-.79l-3.74-3.73A8.05 8.05 0 0 0 11.04 3v.01z" fill="currentColor"></path>
                        </svg>
                        <input
                            onKeyUp={(e) => {
                                if (e.key === "Enter") handleSearch();
                            }}
                            type="text"
                            placeholder="Search Wavefront"
                            value={searchValue}
                            onChange={(e) => setSearchValue(e.target.value)}
                            className="w-full bg-transparent text-[#242424] placeholder-gray-500 outline-none text-sm"
                        />
                    </div>
                )}

                {/* Right actions */}
                <div className="flex items-center gap-3 md:gap-5 ml-auto flex-none">
                    {editorMode ? (
                        <>
                            <button
                                type="button"
                                onClick={handlePublishClick}
                                className="whitespace-nowrap bg-[#1a8917] text-white rounded-full px-4 hover:bg-[#156d12] text-sm font-medium py-1.5"
                            >
                                {edit ? "Save & Publish" : "Publish"}
                            </button>
                            {publishForm &&
                                createPortal(
                                    <PublishForm slug={slug} edit={edit} isOpen={publishForm} setOpen={setPublishForm} />,
                                    document.body
                                )}
                            <AvatarPopover />
                        </>
                    ) : (
                        <>
                            <button
                                type="button"
                                onClick={() => setSearchVisible((v) => !v)}
                                aria-label="Toggle search"
                                className="sm:hidden p-1.5 rounded-full text-gray-500 hover:text-[#242424] hover:bg-gray-100"
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                    <path fillRule="evenodd" clipRule="evenodd" d="M4.1 11.06a6.95 6.95 0 1 1 13.9 0 6.95 6.95 0 0 1-13.9 0zm6.94-8.05a8.05 8.05 0 1 0 5.13 14.26l3.75 3.75a.56.56 0 1 0 .8-.79l-3.74-3.73A8.05 8.05 0 0 0 11.04 3v.01z" fill="currentColor"></path>
                                </svg>
                            </button>

                            {!user.user ? (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => dispatch(setSigninModal({ isOpen: true, data: null }))}
                                        className="whitespace-nowrap text-[#6b6b6b] hover:text-[#242424] text-sm px-2 py-1.5"
                                    >
                                        Sign in
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => dispatch(setSignupModal({ isOpen: true, data: null }))}
                                        className="whitespace-nowrap bg-[#1a8917] text-white rounded-full px-4 hover:bg-[#156d12] text-sm font-medium py-1.5"
                                    >
                                        Get started
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link
                                        to="/editor"
                                        className="hidden md:flex items-center gap-1.5 text-sm text-[#6b6b6b] hover:text-[#242424]"
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M12 20h9" />
                                            <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
                                        </svg>
                                        <span>Write</span>
                                    </Link>
                                    <AvatarPopover />
                                </>
                            )}
                        </>
                    )}
                </div>
            </header>

            {!editorMode && searchVisible && (
                <div className="py-3 px-4 sm:hidden flex border-b border-gray-200 bg-white justify-center items-center w-full">
                    <div className="rounded-full flex gap-2 items-center w-full bg-[#f9f9f9] border border-gray-200 py-2 px-4">
                        <svg onClick={handleSearch} width="18" height="18" className="text-gray-500 h-4 w-4 cursor-pointer flex-none" viewBox="0 0 24 24" fill="none">
                            <path fillRule="evenodd" clipRule="evenodd" d="M4.1 11.06a6.95 6.95 0 1 1 13.9 0 6.95 6.95 0 0 1-13.9 0zm6.94-8.05a8.05 8.05 0 1 0 5.13 14.26l3.75 3.75a.56.56 0 1 0 .8-.79l-3.74-3.73A8.05 8.05 0 0 0 11.04 3v.01z" fill="currentColor"></path>
                        </svg>
                        <input
                            onKeyUp={(e) => {
                                if (e.key === "Enter") handleSearch();
                            }}
                            type="text"
                            placeholder="Search Wavefront"
                            value={searchValue}
                            onChange={(e) => setSearchValue(e.target.value)}
                            className="w-full bg-transparent text-[#242424] outline-none text-sm"
                        />
                    </div>
                </div>
            )}
        </>
    );
};

export default Navbar;
