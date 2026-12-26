import * as Popover from "@radix-ui/react-popover";
import * as Separator from "@radix-ui/react-separator";
import { useSelector, useDispatch } from "react-redux";
import { logoutUser } from "./../slice/userSlice.js";
import { useNavigate } from "react-router-dom";

const MenuItem = ({ onClick, icon, label }) => (
    <button
        type="button"
        onClick={onClick}
        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-[#4a4a4a] hover:text-[#242424] hover:bg-gray-100 rounded-md text-left"
    >
        <span className="text-gray-500 flex-none">{icon}</span>
        <span>{label}</span>
    </button>
);

const AvatarPopover = () => {
    const user = useSelector((state) => state.user.user);
    const navigateTo = useNavigate();
    const dispatch = useDispatch();

    return (
        <Popover.Root>
            <Popover.Trigger asChild>
                <button
                    type="button"
                    aria-label="Account menu"
                    className="h-9 w-9 rounded-full overflow-hidden bg-gray-200 text-gray-700 text-sm font-semibold flex items-center justify-center ring-1 ring-gray-200 hover:ring-gray-400 focus:outline-none focus:ring-2 focus:ring-[#242424]"
                >
                    {user?.profilePic ? (
                        <img className="w-full h-full object-cover" src={user.profilePic} alt={user.name} />
                    ) : (
                        user?.name?.[0]?.toUpperCase() || "U"
                    )}
                </button>
            </Popover.Trigger>
            <Popover.Portal>
                <Popover.Content
                    align="end"
                    sideOffset={8}
                    className="w-64 bg-white border border-gray-200 rounded-xl shadow-xl z-50 p-2"
                >
                    {/* User header */}
                    <div
                        onClick={() => navigateTo("/u/" + user?.username)}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 cursor-pointer mb-1"
                    >
                        <div className="h-10 w-10 rounded-full overflow-hidden bg-gray-200 text-gray-700 text-sm font-semibold flex items-center justify-center flex-none">
                            {user?.profilePic ? (
                                <img className="w-full h-full object-cover" src={user.profilePic} alt={user.name} />
                            ) : (
                                user?.name?.[0]?.toUpperCase() || "U"
                            )}
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#242424] truncate">{user?.name}</p>
                            <p className="text-xs text-[#6b6b6b] truncate">@{user?.username}</p>
                        </div>
                    </div>

                    <Separator.Root className="bg-gray-100 h-px my-1.5" />

                    {/* Primary links */}
                    <div className="flex flex-col gap-0.5">
                        <MenuItem
                            onClick={() => navigateTo("/editor")}
                            label="Write"
                            icon={
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 20h9" />
                                    <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
                                </svg>
                            }
                        />
                        <MenuItem
                            onClick={() => navigateTo("/u/" + user?.username)}
                            label="Profile"
                            icon={
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                                    <circle cx="12" cy="7" r="4" />
                                </svg>
                            }
                        />
                        <MenuItem
                            onClick={() => navigateTo("/me/lists")}
                            label="Library"
                            icon={
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                                </svg>
                            }
                        />
                        <MenuItem
                            onClick={() => navigateTo("/me/stories")}
                            label="Stories"
                            icon={
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                                </svg>
                            }
                        />
                        <MenuItem
                            onClick={() => navigateTo("/me/stats")}
                            label="Stats"
                            icon={
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M3 3v18h18" />
                                    <path d="M18 17V9" />
                                    <path d="M13 17V5" />
                                    <path d="M8 17v-3" />
                                </svg>
                            }
                        />
                        <MenuItem
                            onClick={() => navigateTo("/series")}
                            label="Publications"
                            icon={
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                    <rect width="7" height="7" x="3" y="3" rx="1" />
                                    <rect width="7" height="7" x="14" y="3" rx="1" />
                                    <rect width="7" height="7" x="14" y="14" rx="1" />
                                    <rect width="7" height="7" x="3" y="14" rx="1" />
                                </svg>
                            }
                        />
                    </div>

                    <Separator.Root className="bg-gray-100 h-px my-1.5" />

                    <MenuItem
                        onClick={() => navigateTo("/me/settings")}
                        label="Settings"
                        icon={
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="3" />
                                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
                            </svg>
                        }
                    />

                    <Separator.Root className="bg-gray-100 h-px my-1.5" />

                    <button
                        type="button"
                        onClick={() => {
                            dispatch(logoutUser());
                            navigateTo("/");
                        }}
                        className="w-full px-4 py-2 text-left rounded-md hover:bg-red-50 group"
                    >
                        <p className="text-sm font-medium text-[#242424] group-hover:text-red-600">Sign out</p>
                        <p className="text-xs text-[#6b6b6b] truncate mt-0.5">{user?.email}</p>
                    </button>
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
    );
};

export default AvatarPopover;
