import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setEmailModal, setUpdateProfileModal, setUsernameModal } from "../slice/modalSlice";

const SettingsPage = () => {
    const dispatch = useDispatch();
    const user = useSelector((state) => state?.user?.user);
    const navigateTo = useNavigate();

    useEffect(() => {
        if (!user) navigateTo("/");
    }, [user, navigateTo]);

    return (
        <section className="w-full min-h-screen bg-white">
            <div className="w-full max-w-[728px] mx-auto px-4 sm:px-6 pt-12 pb-20">
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#242424]">
                    Settings
                </h1>

                <div className="flex gap-6 mt-8 text-sm border-b border-gray-200">
                    <span className="pb-3 text-[#242424] font-medium border-b-2 border-[#242424]">
                        Account
                    </span>
                </div>

                <div className="divide-y divide-gray-200 mt-2">
                    {/* Email */}
                    <button
                        type="button"
                        onClick={() => dispatch(setEmailModal({ isOpen: true, data: user?.email }))}
                        className="w-full py-6 flex items-center justify-between gap-4 text-left hover:bg-gray-50/60"
                    >
                        <div className="min-w-0">
                            <h3 className="text-sm font-medium text-[#242424]">Email address</h3>
                            <p className="text-xs text-[#6b6b6b] mt-0.5">Used to sign in to your account</p>
                        </div>
                        <span className="text-sm text-[#6b6b6b] truncate">{user?.email}</span>
                    </button>

                    {/* Username */}
                    <button
                        type="button"
                        onClick={() => dispatch(setUsernameModal({ isOpen: true, data: user?.username }))}
                        className="w-full py-6 flex items-center justify-between gap-4 text-left hover:bg-gray-50/60"
                    >
                        <div className="min-w-0">
                            <h3 className="text-sm font-medium text-[#242424]">Username</h3>
                            <p className="text-xs text-[#6b6b6b] mt-0.5">wavefront.com/@{user?.username}</p>
                        </div>
                        <span className="text-sm text-[#6b6b6b]">@{user?.username}</span>
                    </button>

                    {/* Profile information */}
                    <button
                        type="button"
                        onClick={() =>
                            dispatch(
                                setUpdateProfileModal({
                                    isOpen: true,
                                    data: { name: user?.name, photo: user?.profilePic, bio: user?.bio },
                                })
                            )
                        }
                        className="w-full py-6 flex items-center justify-between gap-4 text-left hover:bg-gray-50/60"
                    >
                        <div className="min-w-0">
                            <h3 className="text-sm font-medium text-[#242424]">Profile information</h3>
                            <p className="text-xs text-[#6b6b6b] mt-0.5">Edit your photo, name, and short bio</p>
                        </div>
                        <div className="flex items-center gap-3 flex-none">
                            <span className="text-sm text-[#6b6b6b] hidden sm:inline">{user?.name}</span>
                            <div className="w-10 h-10 overflow-hidden rounded-full bg-gray-200 text-gray-600 text-sm font-semibold flex items-center justify-center">
                                {user?.profilePic ? (
                                    <img className="w-full h-full object-cover" src={user.profilePic} alt={user.name} />
                                ) : (
                                    user?.name?.[0]?.toUpperCase()
                                )}
                            </div>
                        </div>
                    </button>

                    {/* Danger zone */}
                    <div className="py-8">
                        <h3 className="text-sm font-medium text-red-600">Delete account</h3>
                        <p className="text-xs text-[#6b6b6b] mt-1">
                            Permanently delete your account and all of your published content.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default SettingsPage;
