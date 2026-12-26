import * as Dialog from "@radix-ui/react-dialog";
import { useSelector, useDispatch } from "react-redux";
import notify from "react-hot-toast";
import { setCommentModal, setSigninModal } from "../slice/modalSlice";
import TextArea from "react-textarea-autosize";
import Comment from "./Comment";
import { customAxios } from "../utils/axios";
import { useEffect, useState } from "react";

const findNodeById = (nodes, targetId) => {
    for (const node of nodes) {
        if (node.commentId === targetId) return node;
        if (node.replies?.length) {
            const found = findNodeById(node.replies, targetId);
            if (found) return found;
        }
    }
    return null;
};

const addReplyToTree = (nodes, parentId, newReply) =>
    nodes.map((node) => {
        if (node.commentId === parentId) {
            return { ...node, replies: [...(node.replies || []), newReply] };
        }
        if (node.replies?.length) {
            return { ...node, replies: addReplyToTree(node.replies, parentId, newReply) };
        }
        return node;
    });

const removeCommentFromTree = (nodes, targetId) =>
    nodes
        .filter((node) => node.commentId !== targetId)
        .map((node) => ({
            ...node,
            replies: node.replies?.length ? removeCommentFromTree(node.replies, targetId) : [],
        }));

const CommentModal = () => {
    const dispatch = useDispatch();
    const modalData = useSelector((state) => state.modal.commentModal);
    const curUser = useSelector((state) => state.user.user);
    const [commentData, setCommentData] = useState("");
    const [comments, setComments] = useState([]);
    const [totalCount, setTotalCount] = useState(0);
    const [threadStack, setThreadStack] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const blogId = modalData?.data?.curBlog;

    useEffect(() => {
        if (!blogId) return;
        setLoading(true);
        setThreadStack([]);
        customAxios.get("/comment?blogId=" + blogId)
            .then((res) => {
                setComments(res?.data?.comments || []);
                setTotalCount(res?.data?.totalCount ?? (res?.data?.comments?.length || 0));
            })
            .catch(() => {
                notify("Something went wrong");
            })
            .finally(() => setLoading(false));
    }, [blogId]);

    const handleTopLevelSubmit = async () => {
        if (!curUser) {
            dispatch(setSigninModal({ isOpen: true, data: null }));
            return;
        }
        if (!commentData.trim() || submitting) return;
        setSubmitting(true);
        try {
            const res = await customAxios.post("/comment/new", {
                blogId,
                parentCommentId: null,
                content: commentData.trim(),
            });
            setComments((prev) => [res.data.comment, ...prev]);
            setTotalCount((c) => c + 1);
            setCommentData("");
        } catch {
            notify("Something went wrong");
        } finally {
            setSubmitting(false);
        }
    };

    const handleReplySubmit = async (parentCommentId, text) => {
        if (!curUser) {
            dispatch(setSigninModal({ isOpen: true, data: null }));
            return false;
        }
        try {
            const res = await customAxios.post("/comment/new", {
                blogId,
                parentCommentId,
                content: text,
            });
            setComments((prev) => addReplyToTree(prev, parentCommentId, res.data.comment));
            setTotalCount((c) => c + 1);
            return true;
        } catch {
            notify("Something went wrong");
            return false;
        }
    };

    const handleDelete = async (id) => {
        try {
            const res = await customAxios.post("/comment/delete?commentId=" + id);
            setComments((prev) => removeCommentFromTree(prev, id));
            setThreadStack((stack) => stack.filter((sid) => sid !== id));
            const deleted = res?.data?.deletedCount || 1;
            setTotalCount((c) => Math.max(0, c - deleted));
            notify("Comment deleted");
        } catch {
            notify("Something went wrong");
        }
    };

    const handleOpenThread = (commentId) => {
        setThreadStack((stack) => [...stack, commentId]);
    };

    const handleBackThread = () => {
        setThreadStack((stack) => stack.slice(0, -1));
    };

    const activeRootId = threadStack.length > 0 ? threadStack[threadStack.length - 1] : null;
    const focusedNode = activeRootId ? findNodeById(comments, activeRootId) : null;

    return (
        <Dialog.Root
            open={modalData.isOpen}
            onOpenChange={() =>
                dispatch(setCommentModal({ isOpen: !modalData.isOpen, data: { parentComment: null, reply: false, curBlog: null } }))
            }
        >
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/20 z-40" />
                <Dialog.Content className="fixed right-0 top-0 bottom-0 bg-white overflow-y-auto z-50 w-screen sm:w-[440px] border-l border-gray-200 shadow-2xl">
                    <div className="sticky top-0 bg-white/95 backdrop-blur-sm z-10 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                        <h1 className="font-semibold text-lg text-[#242424]">
                            {focusedNode ? "Thread" : (
                                <>Responses <span className="text-[#6b6b6b] font-normal">({totalCount})</span></>
                            )}
                        </h1>
                        <Dialog.Close className="p-1.5 rounded-full text-gray-500 hover:text-[#242424] hover:bg-gray-100">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                            </svg>
                        </Dialog.Close>
                    </div>

                    <div className="p-6">
                        {focusedNode ? (
                            <>
                                <button
                                    type="button"
                                    onClick={handleBackThread}
                                    className="mb-4 text-xs font-medium text-[#1a8917] hover:underline flex items-center gap-1"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
                                    </svg>
                                    {threadStack.length > 1 ? "Back to previous thread" : "Back to all responses"}
                                </button>
                                <Comment
                                    key={focusedNode.commentId}
                                    comment={focusedNode}
                                    depth={0}
                                    onReplySubmit={handleReplySubmit}
                                    onDelete={handleDelete}
                                    onOpenThread={handleOpenThread}
                                />
                            </>
                        ) : (
                            <>
                                {/* New top-level comment composer */}
                                <div className="border border-gray-200 focus-within:border-[#242424] rounded-lg p-3.5 bg-white shadow-sm mb-6">
                                    {curUser && (
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="w-6 h-6 rounded-full bg-gray-200 text-gray-600 text-[10px] font-semibold flex items-center justify-center overflow-hidden">
                                                {curUser.profilePic ? (
                                                    <img src={curUser.profilePic} alt={curUser.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    curUser.name?.[0]?.toUpperCase()
                                                )}
                                            </div>
                                            <span className="text-xs font-medium text-[#242424]">{curUser.name}</span>
                                        </div>
                                    )}
                                    <TextArea
                                        minRows={3}
                                        onChange={(e) => setCommentData(e.target.value)}
                                        value={commentData}
                                        placeholder="What are your thoughts?"
                                        maxLength={500}
                                        className="w-full resize-none bg-transparent text-sm text-[#242424] outline-none placeholder-gray-400"
                                    />
                                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100">
                                        <span className="text-[11px] text-gray-400">{commentData.length}/500</span>
                                        <button
                                            type="button"
                                            disabled={!commentData.trim() || submitting}
                                            onClick={handleTopLevelSubmit}
                                            className="outline-none bg-[#1a8917] text-white text-xs font-medium px-4 py-1.5 rounded-full hover:bg-[#156d12] disabled:opacity-50"
                                        >
                                            {submitting ? "Posting..." : "Respond"}
                                        </button>
                                    </div>
                                </div>

                                {/* Threaded comments list */}
                                {loading && (
                                    <div className="py-12 text-center text-sm text-gray-500">Loading responses...</div>
                                )}

                                {!loading && comments.length === 0 && (
                                    <div className="py-12 text-center">
                                        <p className="text-sm font-medium text-[#242424]">No responses yet</p>
                                        <p className="text-xs text-[#6b6b6b] mt-1">Be the first to share your thoughts on this story.</p>
                                    </div>
                                )}

                                {!loading && comments.length > 0 && (
                                    <div className="flex flex-col">
                                        {comments.map((comment) => (
                                            <Comment
                                                key={comment.commentId}
                                                comment={comment}
                                                depth={0}
                                                onReplySubmit={handleReplySubmit}
                                                onDelete={handleDelete}
                                                onOpenThread={handleOpenThread}
                                            />
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
};

export default CommentModal;
