/* eslint-disable react/prop-types */
import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { customAxios } from "../utils/axios";
import notify from "react-hot-toast";
import { useSelector, useDispatch } from "react-redux";
import { setSigninModal } from "../slice/modalSlice";

const ProfileInfo = ({ user, setProfileInfo, username, totalFollowers, isFollowed, isSelf }) => {
    const nFormatter = useCallback((num = 0) => {
        if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
        if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
        return String(num);
    }, []);

    const navigateTo = useNavigate();
    const userInfo = useSelector((state) => state.user.user);
    const dispatch = useDispatch();

    const handleFollow = () => {
        if (!userInfo) {
            dispatch(setSigninModal({ isOpen: true, data: null }));
            return;
        }
        customAxios.post("/user/" + username + "/follow").then(() => {
            setProfileInfo((state) => ({ ...state, user: { ...user, totalFollowers: totalFollowers + 1 }, isFollowed: true }));
        }).catch(() => {
            notify("Something went wrong");
        });
    };

    const handleUnfollow = () => {
        if (!userInfo) {
            dispatch(setSigninModal({ isOpen: true, data: null }));
            return;
        }
        customAxios.post("/user/" + username + "/unfollow").then(() => {
            setProfileInfo((state) => ({ ...state, user: { ...user, totalFollowers: Math.max(0, totalFollowers - 1) }, isFollowed: false }));
        }).catch(() => {
            notify("Something went wrong");
        });
    };

    return (
        <div className="w-full flex flex-col">
            <div className="h-24 w-24 overflow-hidden bg-gray-200 text-gray-600 text-3xl font-semibold flex items-center justify-center rounded-full">
                {user?.profileImg ? (
                    <img src={user.profileImg} alt={user.name} className="h-full w-full object-cover" />
                ) : (
                    user?.name?.[0]?.toUpperCase()
                )}
            </div>
            <h2 className="text-lg font-bold text-[#242424] mt-4">{user?.name}</h2>
            <p className="text-xs text-[#6b6b6b]">@{user?.username}</p>

            <div className="flex items-center gap-4 mt-3 text-sm text-[#6b6b6b]">
                <span><strong className="text-[#242424]">{nFormatter(totalFollowers)}</strong> Followers</span>
                <span><strong className="text-[#242424]">{user?.totalStories ?? 0}</strong> Stories</span>
            </div>

            {user?.bio && (
                <p className="text-sm mt-3 text-[#6b6b6b] leading-relaxed">{user.bio}</p>
            )}

            <div className="mt-5">
                {isSelf ? (
                    <button
                        type="button"
                        onClick={() => navigateTo("/me/settings")}
                        className="text-sm font-medium text-[#1a8917] hover:underline"
                    >
                        Edit profile
                    </button>
                ) : isFollowed ? (
                    <button
                        type="button"
                        onClick={handleUnfollow}
                        className="text-sm font-medium text-[#1a8917] border border-[#1a8917] rounded-full px-5 py-1.5 hover:bg-green-50"
                    >
                        Following
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={handleFollow}
                        className="text-sm font-medium text-white bg-[#1a8917] rounded-full px-5 py-1.5 hover:bg-[#156d12]"
                    >
                        Follow
                    </button>
                )}
            </div>
        </div>
    );
};

export default ProfileInfo;
