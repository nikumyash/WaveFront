import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { customAxios } from "../utils/axios";

// eslint-disable-next-line react/prop-types
const NavItem = ({ active, icon, label, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-left ${
            active
                ? "bg-gray-100 text-[#242424] font-semibold"
                : "text-[#6b6b6b] hover:text-[#242424] hover:bg-gray-50"
        }`}
    >
        <span className="flex-none">{icon}</span>
        <span className="truncate">{label}</span>
    </button>
);

// eslint-disable-next-line react/prop-types
const SidebarDrawer = ({ isOpen, onClose }) => {
    const navigateTo = useNavigate();
    const location = useLocation();
    const curUser = useSelector((state) => state?.user?.user);
    const [topics, setTopics] = useState([]);

    useEffect(() => {
        if (!isOpen) return;
        customAxios.get("/topic/top?limit=8")
            .then((res) => setTopics(res?.data?.topics || []))
            .catch(() => {});
    }, [isOpen]);

    const go = (path) => {
        navigateTo(path);
        onClose();
    };

    const isActive = (path) => location.pathname === path;

    return (
        <>
            {/* Backdrop */}
            {isOpen && (
                <div
                    onClick={onClose}
                    className="fixed inset-0 bg-black/20 z-[55]"
                />
            )}

            {/* Sliding left panel */}
            <aside
                className={`fixed top-0 left-0 h-screen w-64 bg-white border-r border-gray-200 z-[60] flex flex-col transform transition-transform duration-200 ease-out ${
                    isOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="h-14 px-5 border-b border-gray-200 flex items-center justify-between flex-none">
                    <button
                        type="button"
                        onClick={() => go("/")}
                        className="flex items-center gap-2"
                    >
                        <img src="/logo.png" alt="Wavefront" className="w-7 h-7 object-contain" />
                        <span className="font-serif font-bold text-lg text-[#242424]">Wavefront</span>
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close sidebar"
                        className="p-1.5 rounded-full text-gray-500 hover:text-[#242424] hover:bg-gray-100"
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M18 6 6 18" />
                            <path d="m6 6 12 12" />
                        </svg>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-5">
                    <nav className="flex flex-col gap-0.5">
                        <NavItem
                            active={isActive("/") && !location.search}
                            onClick={() => go("/")}
                            label="Home"
                            icon={
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                                    <polyline points="9 22 9 12 15 12 15 22" />
                                </svg>
                            }
                        />
                        <NavItem
                            active={isActive("/popular")}
                            onClick={() => go("/popular")}
                            label="Popular Stories"
                            icon={
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
                                </svg>
                            }
                        />
                        <NavItem
                            active={isActive("/series")}
                            onClick={() => go("/series")}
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
                        {curUser && (
                            <>
                                <NavItem
                                    active={isActive("/me/lists")}
                                    onClick={() => go("/me/lists")}
                                    label="Library"
                                    icon={
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                                        </svg>
                                    }
                                />
                                <NavItem
                                    active={isActive("/me/stories")}
                                    onClick={() => go("/me/stories")}
                                    label="Stories"
                                    icon={
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                                        </svg>
                                    }
                                />
                                <NavItem
                                    active={isActive("/me/stats")}
                                    onClick={() => go("/me/stats")}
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
                                <NavItem
                                    active={isActive(`/u/${curUser.username}`)}
                                    onClick={() => go(`/u/${curUser.username}`)}
                                    label="Profile"
                                    icon={
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                                            <circle cx="12" cy="7" r="4" />
                                        </svg>
                                    }
                                />
                            </>
                        )}
                    </nav>

                    {/* Famous topics */}
                    {topics.length > 0 && (
                        <div className="pt-4 border-t border-gray-100 px-1">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 px-3 mb-2">
                                Popular Topics
                            </p>
                            <div className="flex flex-wrap gap-1.5 px-2">
                                {topics.map((t) => (
                                    <button
                                        key={t.name}
                                        type="button"
                                        onClick={() => go(`/?topic=${encodeURIComponent(t.name)}`)}
                                        className="text-xs px-3 py-1.5 rounded-full bg-[#f2f2f2] hover:bg-gray-200 text-[#242424]"
                                    >
                                        {t.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar footer */}
                <div className="px-5 py-4 border-t border-gray-100 text-xs text-gray-400 flex flex-col gap-1.5 flex-none">
                    <div className="flex items-center gap-3">
                        <button type="button" onClick={() => go("/")} className="hover:text-[#242424]">Home</button>
                        <button type="button" onClick={() => go("/series")} className="hover:text-[#242424]">Publications</button>
                        <button type="button" onClick={() => go("/popular")} className="hover:text-[#242424]">Popular</button>
                    </div>
                    <p className="text-[11px] text-gray-400">Wavefront · Made by Yash Nikum</p>
                </div>
            </aside>
        </>
    );
};

export default SidebarDrawer;
