const router = require("express").Router();
const { blogValidation } = require("../validations/blog.validation");
const {
    createBlog,
    searchBlogs,
    getFollowingFeed,
    getMyStories,
    getAuthorStats,
    searchBlogsbyUser,
    getBlog,
    editBlog,
    likeBlog,
    unlikeBlog,
    clapBlog,
    toggleBookmark,
    getBookmarkedBlogs,
    getSuggestedBlog,
    deleteBlog,
    getPopularBlog,
    recentlyViewed,
} = require("./../controllers/blog.controller");
const {isAuthenticated,checkUser} = require("./../middlewares/auth.middleware");

router.post("/create",isAuthenticated,blogValidation,createBlog);
router.get("/",checkUser,searchBlogs);
router.get("/popular",getPopularBlog);
router.get("/following",isAuthenticated,getFollowingFeed);
router.get("/my-stories",isAuthenticated,getMyStories);
router.get("/stats",isAuthenticated,getAuthorStats);
router.get("/bookmarks/list",isAuthenticated,getBookmarkedBlogs);
router.get("/recent",isAuthenticated,recentlyViewed);
router.get("/u/:user",searchBlogsbyUser);
router.get("/:slug",checkUser,getBlog);
router.post("/:blogSlug/edit",isAuthenticated,blogValidation,editBlog);
router.post("/:blog/like",isAuthenticated,likeBlog);
router.post("/:blog/unlike",isAuthenticated,unlikeBlog);
router.post("/:blog/clap",isAuthenticated,clapBlog);
router.post("/:blog/bookmark",isAuthenticated,toggleBookmark);
router.get("/:slug/suggested",getSuggestedBlog);
router.post("/:slug/delete",isAuthenticated,deleteBlog);

module.exports = router;
