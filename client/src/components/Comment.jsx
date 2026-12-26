/* eslint-disable react/prop-types */
import { useState } from "react";
import timeSetter from "./../utils/time";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import TextArea from "react-textarea-autosize";
import { setCommentModal, setSigninModal } from "../slice/modalSlice";

const MAX_INLINE_DEPTH = 2; // 0, 1, 2 => 3 visual levels deep

const countDescendants = (node) => {
    if (!node?.replies?.length) return 0;
    return node.replies.reduce((sum, r) => sum + 1 + countDescendants(r), 0);
};

const Comment = ({
    comment,
    depth = 0,
    onReplySubmit,
    onDelete,
    onOpenThread,
}) => {
    const timeAgo = new timeSetter("en-US");
    const dispatch = useDispatch();
    const navigateTo = useNavigate();
    const curUser = useSelector((state) => state.user.user);
    const [collapsed, setCollapsed] = useState(false);
    const [showReplyBox, setShowReplyBox] = useState(false);
    const [replyText, setReplyText] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const {
        commentId,
        commentedBy,
        content,
        isAuthor,
        isEditable,
        commentedAt,
        replies = [],
    } = comment;

    const handleUserLink = () => {
        dispatch(setCommentModal({ isOpen: false, data: { parentComment: null, reply: false, curBlog: null } }));
        navigateTo("/u/" + commentedBy?.username);
    };

    const handleToggleReply = () => {
        if (!curUser) {
            dispatch(setSigninModal({ isOpen: true, data: null }));
            return;
        }
        setShowReplyBox((v) => !v);
    };

    const handleSendReply = async () => {
        if (!replyText.trim() || submitting) return;
        setSubmitting(true);
        const ok = await onReplySubmit(commentId, replyText.trim());
        setSubmitting(false);
        if (ok) {
            setReplyText("");
            setShowReplyBox(false);
            setCollapsed(false);
        }
    };

    const indentClass = depth > 0 ? "ml-2.5 pl-3 border-l-2 border-gray-200 hover:border-gray-400" : "";
    const totalReplies = countDescendants(comment);
    const atMaxDepth = depth >= MAX_INLINE_DEPTH;

    return (
        <div className={`w-full ${depth === 0 ? "py-3 border-b border-gray-100" : "mt-3"}`}>
            <div className={`flex flex-col ${indentClass}`}>
                {/* Header */}
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                        <button
                            type="button"
                            onClick={handleUserLink}
                            className="w-7 h-7 rounded-full bg-gray-200 text-gray-600 text-[11px] font-semibold flex items-center justify-center overflow-hidden flex-none"
                        >
                            {commentedBy?.profileImg ? (
                                <img src={commentedBy.profileImg} alt={commentedBy.name} className="w-full h-full object-cover" />
                            ) : (
                                commentedBy?.name?.[0]?.toUpperCase()
                            )}
                        </button>
                        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                            <button
                                type="button"
                                onClick={handleUserLink}
                                className="text-[13px] font-semibold text-[#242424] hover:underline truncate"
                            >
                                {commentedBy?.name}
                            </button>
                            {isAuthor && (
                                <span className="bg-[#1a8917] text-[10px] font-semibold tracking-wide px-1.5 py-0.5 rounded-full text-white leading-none">
                                    AUTHOR
                                </span>
                            )}
                            <span className="text-gray-300 text-xs">·</span>
                            <span className="text-xs text-[#6b6b6b] whitespace-nowrap">
                                {commentedAt ? timeAgo.format(new Date(commentedAt)) : "just now"}
                            </span>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setCollapsed((v) => !v)}
                        title={collapsed ? "Expand thread" : "Collapse thread"}
                        className="text-xs text-gray-400 hover:text-[#242424] px-1.5 py-0.5 rounded flex-none"
                    >
                        {collapsed ? `[+${totalReplies + 1}]` : "−"}
                    </button>
                </div>

                {/* Body & actions */}
                {!collapsed && (
                    <>
                        <p className="text-[14px] text-[#242424] leading-relaxed mt-1.5 pl-9 whitespace-pre-wrap break-words">
                            {content}
                        </p>

                        <div className="flex items-center gap-4 mt-1.5 pl-9 text-xs text-[#6b6b6b]">
                            <button
                                type="button"
                                onClick={handleToggleReply}
                                className="font-medium hover:text-[#242424] flex items-center gap-1"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" className="w-3.5 h-3.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3" />
                                </svg>
                                Reply
                            </button>

                            {isEditable && (
                                <button
                                    type="button"
                                    onClick={() => onDelete(commentId)}
                                    className="hover:text-red-600 flex items-center gap-1"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" className="w-3.5 h-3.5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                    </svg>
                                    Delete
                                </button>
                            )}
                        </div>

                        {/* Inline reply composer */}
                        {showReplyBox && (
                            <div className="mt-2.5 pl-9">
                                <div className="border border-gray-300 focus-within:border-[#242424] rounded-md p-2 bg-[#f9f9f9]">
                                    <TextArea
                                        autoFocus
                                        minRows={2}
                                        value={replyText}
                                        onChange={(e) => setReplyText(e.target.value)}
                                        placeholder={`Reply to ${commentedBy?.name}...`}
                                        maxLength={500}
                                        className="w-full resize-none bg-transparent text-sm text-[#242424] outline-none"
                                    />
                                    <div className="flex items-center justify-end gap-2 mt-1.5">
                                        <button
                                            type="button"
                                            onClick={() => { setShowReplyBox(false); setReplyText(""); }}
                                            className="text-xs px-3 py-1 rounded-full text-gray-600 hover:bg-gray-200"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="button"
                                            disabled={!replyText.trim() || submitting}
                                            onClick={handleSendReply}
                                            className="text-xs px-3.5 py-1 rounded-full bg-[#1a8917] text-white font-medium hover:bg-[#156d12] disabled:opacity-50"
                                        >
                                            {submitting ? "Posting..." : "Reply"}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Nested replies (up to 3 levels deep) or "Show Replies" link */}
                        {replies.length > 0 && (
                            atMaxDepth ? (
                                <button
                                    type="button"
                                    onClick={() => onOpenThread && onOpenThread(commentId)}
                                    className="mt-2 ml-9 w-fit text-xs font-medium text-[#1a8917] hover:underline flex items-center gap-1"
                                >
                                    Show replies ({totalReplies})
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3 h-3">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                                    </svg>
                                </button>
                            ) : (
                                <div className="mt-1">
                                    {replies.map((reply) => (
                                        <Comment
                                            key={reply.commentId}
                                            comment={reply}
                                            depth={depth + 1}
                                            onReplySubmit={onReplySubmit}
                                            onDelete={onDelete}
                                            onOpenThread={onOpenThread}
                                        />
                                    ))}
                                </div>
                            )
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default Comment;
