const express = require("express");
require('dotenv').config();
const dbConnect = require('./config/dbconfig');
const authRouter = require('./routes/auth.route.js');
const blogRouter = require("./routes/blog.route");
const userRouter = require("./routes/user.router.js");
const topicRouter = require("./routes/topic.route.js");
const commentRouter = require("./routes/comment.route.js");
const viewRouter = require("./routes/view.route.js");
const listRouter = require("./routes/list.route.js");
const highlightRouter = require("./routes/highlight.route.js");
const seriesRouter = require("./routes/series.route.js");
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { requestUploadUrl, handleLocalUpload } = require("./controllers/upload.controller.js");
const { UPLOADS_DIR } = require("./services/storage/storage.service.js");
const { isAuthenticated } = require("./middlewares/auth.middleware.js");
const { metricsMiddleware, metricsHandler } = require("./middlewares/metrics.middleware.js");

dbConnect();
const app = express();

app.use(cors({origin:"http://localhost:5173",methods:['GET', 'PUT', 'POST','DELETE'],credentials:true}));
app.use(cookieParser());
app.use(express.json({limit:50*1024*1024}));
app.use(express.urlencoded({extended:true}));
app.use(metricsMiddleware);

app.get('/metrics', metricsHandler);
app.get('/health',(req,res)=>{
  res.status(200).json({status:"Server is active"});
})
app.use('/auth',authRouter);
app.use('/blog',blogRouter);
app.use('/user',userRouter);
app.use("/topic",topicRouter);
app.use("/comment",commentRouter);
app.use("/view",viewRouter);
app.use("/lists",listRouter);
app.use("/highlights",highlightRouter);
app.use("/series",seriesRouter);
app.use("/uploads",express.static(UPLOADS_DIR));
app.get('/uploadImage',isAuthenticated,requestUploadUrl);
app.put('/uploadImage/local/:filename',isAuthenticated,handleLocalUpload);
app.use('*',(req,res)=>{
    res.status(404).json({success:false,error:"Page not found"})
})

app.listen(process.env.PORT || 3000,()=>{
    console.log("Listening to port no",process.env.PORT);
})