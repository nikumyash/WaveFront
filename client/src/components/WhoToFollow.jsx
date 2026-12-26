import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import notify from "react-hot-toast";
import { customAxios } from "../utils/axios";
import { setSigninModal } from "../slice/modalSlice";

const WhoToFollow = () => {
    const dispatch = useDispatch();
    const curUser = useSelector((state) => state?.user?.user);
    const [users, setUsers] = useState([]);
    const [followed, setFollowed] = useState({});

    useEffect(() => {
        customAxios.get("/user/who-to-follow?limit=3").then((res) => {
            setUsers(res?.data?.users || []);
        }).catch(() => {});
    }, [curUser]);

    const handleToggleFollow = async (username) => {
        if (!curUser) {
            dispatch(setSigninModal({ isOpen: true, data: null }));
            return;
        }
        const isCurrentlyFollowed = Boolean(followed[username]);
        try {
            if (isCurrentlyFollowed) {
                await customAxios.post(`/user/${username}/unfollow`);
            } else {
                await customAxios.post(`/user/${username}/follow`);
            }
            setFollowed((prev) => ({ ...prev, [username]: !isCurrentlyFollowed }));
        } catch (e) {
            notify("Something went wrong.");
        }
    };

    if (!users.length) return null;

    return (
        <div className="w-full">
            <h2 className="text-[15px] font-semibold text-[#242424] mb-4">Who to follow</h2>
            <div className="flex flex-col gap-4">
                {users.map((u) => {
                    const isFollowed = Boolean(followed[u.username]);
                    return (
                        <div key={u.username} className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-2.5 min-w-0">
                                <Link
                                    to={`/u/${u.username}`}
                                    className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 text-xs font-medium flex items-center justify-center overflow-hidden flex-none"
                                >
                                    {u.profileImg ? (
                                        <img src={u.profileImg} alt={u.name} className="w-full h-full object-cover" />
                                    ) : (
                                        u.name?.[0]?.toUpperCase()
                                    )}
                                </Link>
                                <div className="min-w-0">
                                    <Link to={`/u/${u.username}`} className="text-sm font-semibold text-[#242424] hover:underline line-clamp-1">
                                        {u.name}
                                    </Link>
                                    {u.bio && <p className="text-xs text-[#6b6b6b] line-clamp-2 mt-0.5 leading-snug">{u.bio}</p>}
                                </div>
                            </div>
                            <button
                                onClick={() => handleToggleFollow(u.username)}
                                className={`flex-none text-xs rounded-full px-3 py-1.5 border whitespace-nowrap ${
                                    isFollowed
                                        ? "bg-[#242424] text-white border-[#242424]"
                                        : "bg-white text-[#242424] border-[#242424] hover:bg-gray-50"
                                }`}
                            >
                                {isFollowed ? "Following" : "Follow"}
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default WhoToFollow;
