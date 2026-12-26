require("dotenv").config();
const mongoose = require("mongoose");
const { nanoid } = require("nanoid");
const User = require("./models/user.model");
const Topic = require("./models/topic.model");
const Blog = require("./models/blog.model");
const Comment = require("./models/comment.model");
const View = require("./models/view.model");
const Like = require("./models/like.model");
const Series = require("./models/series.model");

const USERS = [
    {
        email: "demo@wavefront.com",
        name: "Demo User",
        username: "demo",
        bio: "Curious reader and occasional writer exploring software, design, and calm technology.",
        profileImg: "https://i.pravatar.cc/200?img=12",
        totalFollowers: 142,
    },
    {
        email: "maya.lin@wavefront.com",
        name: "Maya Lin",
        username: "mayalin",
        bio: "Staff frontend engineer writing about web performance, design systems, and thoughtful interfaces.",
        profileImg: "https://i.pravatar.cc/200?img=47",
        totalFollowers: 2480,
    },
    {
        email: "daniel.okafor@wavefront.com",
        name: "Daniel Okafor",
        username: "danielokafor",
        bio: "Distributed systems architect. Previously led platform reliability teams. Coffee enthusiast.",
        profileImg: "https://i.pravatar.cc/200?img=33",
        totalFollowers: 1890,
    },
    {
        email: "priya.sharma@wavefront.com",
        name: "Priya Sharma",
        username: "priyasharma",
        bio: "Product designer focused on editorial typography, reading experiences, and human-centered AI.",
        profileImg: "https://i.pravatar.cc/200?img=32",
        totalFollowers: 3120,
    },
    {
        email: "lucas.meyer@wavefront.com",
        name: "Lucas Meyer",
        username: "lucasmeyer",
        bio: "Writer and indie maker sharing essays on deep work, tools for thought, and sustainable habits.",
        profileImg: "https://i.pravatar.cc/200?img=15",
        totalFollowers: 960,
    },
    {
        email: "hana.sato@wavefront.com",
        name: "Hana Sato",
        username: "hanasato",
        bio: "Machine learning researcher translating papers into clear, practical engineering guides.",
        profileImg: "https://i.pravatar.cc/200?img=44",
        totalFollowers: 4210,
    },
    {
        email: "omar.hassan@wavefront.com",
        name: "Omar Hassan",
        username: "omarhassan",
        bio: "Backend engineer obsessed with Linux, Docker, Postgres, and fast developer workflows.",
        profileImg: "https://i.pravatar.cc/200?img=52",
        totalFollowers: 1540,
    },
    {
        email: "sofia.rossi@wavefront.com",
        name: "Sofia Rossi",
        username: "sofiarossi",
        bio: "UX researcher and storyteller exploring how people build trust with everyday software.",
        profileImg: "https://i.pravatar.cc/200?img=25",
        totalFollowers: 2015,
    },
    {
        email: "arjun.patel@wavefront.com",
        name: "Arjun Patel",
        username: "arjunpatel",
        bio: "Startup founder and engineering manager writing honestly about team culture and product craft.",
        profileImg: "https://i.pravatar.cc/200?img=60",
        totalFollowers: 2790,
    },
    {
        email: "claire.dubois@wavefront.com",
        name: "Claire Dubois",
        username: "clairedubois",
        bio: "Editorial writer covering creativity, digital minimalism, and the future of independent media.",
        profileImg: "https://i.pravatar.cc/200?img=20",
        totalFollowers: 1680,
    },
    {
        email: "kenji.tanaka@wavefront.com",
        name: "Kenji Tanaka",
        username: "kenjitanaka",
        bio: "Security engineer writing clear guides on authentication, cryptography, and web resilience.",
        profileImg: "https://i.pravatar.cc/200?img=68",
        totalFollowers: 1320,
    },
    {
        email: "nina.kowalski@wavefront.com",
        name: "Nina Kowalski",
        username: "ninakowalski",
        bio: "Data scientist sharing essays on analytics, experimentation, and telling stories with numbers.",
        profileImg: "https://i.pravatar.cc/200?img=9",
        totalFollowers: 2240,
    },
];

const TOPIC_NAMES = [
    "Technology",
    "Programming",
    "Design",
    "AI",
    "Productivity",
    "Writing",
    "Startups",
    "DevOps",
    "Data",
    "Security",
];

const makeContent = (title, subtitle, topic) => ({
    time: Date.now(),
    blocks: [
        {
            type: "paragraph",
            data: { text: `${subtitle} In this piece, we take a practical look at what actually matters when working in ${topic.toLowerCase()} today.` },
        },
        {
            type: "header",
            data: { text: "Why This Matters Right Now", level: 2 },
        },
        {
            type: "paragraph",
            data: { text: `Teams and individuals often get buried under complex tooling and shifting trends. Taking a step back to examine the fundamentals behind "${title}" clarifies which habits deliver lasting value and which are just noise.` },
        },
        {
            type: "paragraph",
            data: { text: "The best practitioners focus on feedback loops, simplicity, and clarity. When you shorten the distance between an idea and honest feedback, quality rises naturally." },
        },
        {
            type: "header",
            data: { text: "Practical Lessons to Apply", level: 2 },
        },
        {
            type: "paragraph",
            data: { text: "Start small. Pick one bottleneck you hit every week, measure what slows you down, and remove friction before adding new layers. Small compounding improvements almost always outperform sweeping rewrites." },
        },
        {
            type: "paragraph",
            data: { text: "Write down what you learn as you go. Sharing honest notes helps others avoid the same traps and sharpens your own understanding far more than passive reading ever will." },
        },
    ],
    version: "2.29.0",
});

const hoursAgo = (hours) => new Date(Date.now() - hours * 60 * 60 * 1000);

const slugify = (text) =>
    text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

const STORY_SEEDS = [
    // Technology / Programming
    ["Designing Calm Interfaces for Focused Reading", "Why whitespace, restrained typography, and quiet chrome still beat every noisy feed.", ["Design", "Technology"], "priyasharma", 5420, 428],
    ["Why Boring Databases Still Win in Production", "Lessons from scaling real workloads with simple schemas, clear indexes, and predictable ops.", ["Programming", "Technology"], "danielokafor", 8940, 612],
    ["Making React Apps Feel Instant Without Magic", "Practical habits for faster initial loads, cleaner state, and zero wasted renders.", ["Programming", "Technology"], "mayalin", 6120, 389],
    ["Notes on Building Software That Lasts Ten Years", "Dependency hygiene, readable code, and the underrated joy of deleting things.", ["Programming", "Writing"], "danielokafor", 11240, 718],
    ["The Case for Fewer JavaScript Dependencies", "Every package you install is a promise to maintain someone else's code.", ["Programming", "Technology"], "mayalin", 4870, 310],
    ["Understanding Event Loops Without the Jargon", "A calm visual mental model for async behavior in modern Node.js apps.", ["Programming", "Technology"], "omarhassan", 7650, 520],
    ["When to Split a Monolith (And When Not To)", "Most teams migrate too early and pay the complexity tax for years.", ["Programming", "DevOps"], "danielokafor", 9320, 641],
    ["Clean API Design Starts With Naming", "Consistent resource names save more hours than any auto-generated doc tool.", ["Programming", "Technology"], "omarhassan", 3840, 245],
    ["Debugging Production Issues Like a Detective", "Form one hypothesis at a time, check logs honestly, and never guess twice.", ["Programming", "DevOps"], "kenjitanaka", 5180, 334],
    ["Why Good Error Messages Are a Feature", "Helpful failure states turn frustrated users into loyal ones.", ["Design", "Programming"], "priyasharma", 4290, 289],
    ["Refactoring Legacy Code Without Breaking Sleep", "Small, reversible commits beat heroic weekend rewrites every time.", ["Programming", "Productivity"], "mayalin", 6540, 412],
    ["The Real Cost of Over-Engineering Early", "Build for the problem you have today while keeping tomorrow easy to change.", ["Programming", "Startups"], "arjunpatel", 7120, 495],

    // AI
    ["Small AI Workflows That Actually Save Time", "Skipping the hype in favor of quiet, repeatable tools that fit into daily creative work.", ["AI", "Productivity"], "lucasmeyer", 7310, 504],
    ["How to Evaluate LLM Outputs With Real Metrics", "Moving past vibe checks toward structured test sets and clear rubrics.", ["AI", "Data"], "hana.sato".replace(".", ""), 9850, 688],
    ["RAG Explained Simply for Full-Stack Engineers", "Chunking, embeddings, and retrieval tradeoffs without the academic fog.", ["AI", "Programming"], "hanasato", 12450, 845],
    ["Prompt Design Is Just Clear Technical Writing", "Specific context, constraints, and examples beat clever tricks every time.", ["AI", "Writing"], "clairedubois", 6430, 419],
    ["Running Local Models on Everyday Laptops", "What works surprisingly well offline and where cloud APIs still lead.", ["AI", "Technology"], "omarhassan", 8120, 560],
    ["Designing Honest AI Features Users Trust", "Showing uncertainty, citations, and easy escape hatches.", ["AI", "Design"], "sofiarossi", 5390, 372],
    ["The Hidden Latency Tax in AI Products", "Streaming, caching, and optimistic UI keep conversational apps snappy.", ["AI", "Programming"], "mayalin", 4760, 298],
    ["What Researchers Mean by Context Rot", "Why stuffing huge prompts often degrades reasoning accuracy.", ["AI", "Data"], "hanasato", 6890, 451],

    // Design
    ["Building a Design System With Just Three Tokens", "Before creating fifty component variants, nail color, spacing, and type scale.", ["Design", "Programming"], "priyasharma", 4760, 342],
    ["Typography Rules Every Developer Should Know", "Line height, measure, and font pairing fix 80% of rough UIs.", ["Design", "Technology"], "priyasharma", 8340, 602],
    ["Why Empty States Deserve Real Design Love", "First impressions happen when a user's dashboard has zero items.", ["Design", "Startups"], "sofiarossi", 3920, 274],
    ["Dark Mode Is Not Just Inverted Colors", "Elevation, contrast ratios, and eye comfort in low-light interfaces.", ["Design", "Technology"], "mayalin", 5640, 381],
    ["Conducting Five-Minute Usability Tests", "You do not need a lab to watch someone struggle with your checkout button.", ["Design", "Startups"], "sofiarossi", 3480, 226],
    ["The Subtle Power of Micro-Copy", "Changing two words on a button can double completion rates.", ["Design", "Writing"], "clairedubois", 4120, 305],
    ["Designing Feeds That Respect Your Time", "Chronological clarity over endless engagement traps.", ["Design", "Productivity"], "sofiarossi", 6270, 443],
    ["Grids, Margins, and Visual Breathing Room", "Why cramming more above the fold usually hurts comprehension.", ["Design", "Technology"], "priyasharma", 4950, 319],

    // Productivity & Writing
    ["The Quiet Art of Writing Every Week", "How publishing imperfect essays on a steady rhythm sharpens your thinking.", ["Writing", "Productivity"], "lucasmeyer", 3980, 295],
    ["How I Structure My Mornings for Deep Work", "A realistic routine for protecting ninety uninterrupted minutes before messages.", ["Productivity", "Writing"], "mayalin", 3290, 264],
    ["Keeping a Personal Knowledge Base That Stays Useful", "Capture less, link thoughtfully, and review once a week.", ["Productivity", "Writing"], "lucasmeyer", 5840, 408],
    ["How to Write Technical Posts People Actually Finish", "Open with the problem, show real code, and respect the reader's clock.", ["Writing", "Programming"], "clairedubois", 7480, 533],
    ["Saying No Without Burning Bridges", "Protecting focus is mostly about clear, kind expectations.", ["Productivity", "Startups"], "arjunpatel", 6190, 427],
    ["The Difference Between Being Busy and Effective", "Shipping one thoughtful outcome beats answering forty tiny pings.", ["Productivity", "Startups"], "lucasmeyer", 4630, 318],
    ["Outlining Long Essays in Fifteen Minutes", "Three bullet points per section prevent rambling drafts.", ["Writing", "Productivity"], "clairedubois", 3150, 214],
    ["Why Reading Old Books Makes You a Better Writer", "Timeless prose teaches rhythm that tweets never will.", ["Writing", "Design"], "clairedubois", 4890, 362],

    // Startups
    ["What Our First Hundred Users Actually Taught Us", "Spoiler: almost nobody used the feature we spent three months polishing.", ["Startups", "Technology"], "arjunpatel", 8720, 598],
    ["Shipping Faster by Cutting Scope in Half", "Every launch deadline is an opportunity to discover the real MVP.", ["Startups", "Productivity"], "arjunpatel", 6540, 439],
    ["Pricing Your First SaaS Without Guessing Blindly", "Simple tiers, clear value metrics, and talking to paying customers early.", ["Startups", "Data"], "arjunpatel", 5410, 364],
    ["Building in Public Without Becoming a Marketer", "Share honest progress logs instead of manufactured hype.", ["Startups", "Writing"], "lucasmeyer", 4280, 287],
    ["Hiring Your First Five Engineers", "Looking for ownership, clarity, and kindness over trivia knowledge.", ["Startups", "Programming"], "danielokafor", 7960, 541],
    ["When Customer Feedback Conflicts With Your Vision", "Listening for the underlying pain instead of building every request.", ["Startups", "Design"], "sofiarossi", 4730, 312],

    // DevOps
    ["Docker Compose Patterns for Local Development", "Clean volumes, fast builds, and predictable service networking.", ["DevOps", "Programming"], "omarhassan", 10420, 709],
    ["Zero-Downtime Deploys Made Simple", "Health checks, graceful shutdowns, and reversible migrations.", ["DevOps", "Technology"], "omarhassan", 6820, 456],
    ["Monitoring What Users Actually Feel", "Why error rates and p95 latency beat CPU graphs every time.", ["DevOps", "Data"], "danielokafor", 5930, 398],
    ["A Practical Guide to Nginx Reverse Proxies", "Routing, caching headers, and sensible rate limits in one clean file.", ["DevOps", "Security"], "omarhassan", 7190, 487],
    ["Taming CI Pipelines That Take Too Long", "Caching layers and parallel checks bring twenty-minute builds under four.", ["DevOps", "Productivity"], "mayalin", 4640, 311],
    ["Backups Do Not Count Until You Restore One", "Scheduling a quarterly fire drill saves startups from disaster.", ["DevOps", "Security"], "kenjitanaka", 5370, 376],

    // Data
    ["Telling Clear Stories With Simple Charts", "Removing chartjunk so the insight jumps off the page.", ["Data", "Design"], "ninakowalski", 6150, 422],
    ["A/B Testing Mistakes That Skew Your Decisions", "Peeking early, tiny samples, and ignoring long-term retention.", ["Data", "Startups"], "ninakowalski", 7430, 518],
    ["SQL Habits That Make Analytics Effortless", "CTEs, window functions, and readable formatting for shared queries.", ["Data", "Programming"], "ninakowalski", 8910, 624],
    ["Vanity Metrics vs. Signals That Actually Move Revenue", "Focusing your weekly dashboard on five numbers that drive action.", ["Data", "Startups"], "arjunpatel", 5120, 349],
    ["Why Data Quality Beats Fancy Models", "Garbage in still means garbage out, even with giant neural nets.", ["Data", "AI"], "hanasato", 6740, 463],
    ["Cohort Retention Explained in Plain English", "Reading the single table that tells you if users come back.", ["Data", "Startups"], "ninakowalski", 5580, 384],

    // Security
    ["JWT Access and Refresh Tokens Without the Confusion", "Short-lived tokens, HttpOnly cookies, and clean rotation flows.", ["Security", "Programming"], "kenjitanaka", 9680, 672],
    ["Input Validation Habits That Block Common Attacks", "Escaping regexes, validating schemas, and never trusting query params.", ["Security", "Programming"], "kenjitanaka", 6430, 441],
    ["Securing File Uploads in Node.js Applications", "Path traversal checks, size limits, and safe static serving.", ["Security", "DevOps"], "kenjitanaka", 5890, 395],
    ["Secrets Management Basics for Small Teams", "Keeping keys out of git and rotating credentials cleanly.", ["Security", "DevOps"], "omarhassan", 4720, 329],
    ["Why Simple Auth Flows Are Safer Auth Flows", "Every unused third-party provider widens your attack surface.", ["Security", "Technology"], "kenjitanaka", 7260, 508],
    ["Threat Modeling in Twenty Minutes a Sprint", "Three simple questions that catch design flaws before coding starts.", ["Security", "Startups"], "ninakowalski", 4180, 281],
];

const SAMPLE_COMMENTS = [
    "Really enjoyed this breakdown — practical and easy to follow.",
    "Bookmarking this to share with my team tomorrow.",
    "The framing around simplicity over cleverness hits home.",
    "Great write-up. Would love a follow-up post diving deeper into examples.",
    "Short, crisp, and genuinely useful. Thanks for sharing!",
    "I ran into this exact issue last month and wish I had read this sooner.",
];

async function seed() {
    const uri = process.env.MONGO_URI || "mongodb://mongo:27017/wavefront";
    await mongoose.connect(uri, { autoIndex: true });
    console.log("Connected to MongoDB:", uri);

    // 1. Topics
    const topicMap = {};
    for (const name of TOPIC_NAMES) {
        const topic = await Topic.findOneAndUpdate(
            { name },
            { $setOnInsert: { name, totalBlogs: 0 } },
            { upsert: true, new: true }
        );
        topicMap[name] = topic;
    }

    // 2. Users
    const userMap = {};
    for (const u of USERS) {
        let user = await User.findOne({ email: u.email });
        if (!user) {
            user = await User.create({
                ...u,
                hash: nanoid(32),
            });
        } else {
            user.profileImg = user.profileImg || u.profileImg;
            user.bio = user.bio || u.bio;
            user.totalFollowers = Math.max(user.totalFollowers || 0, u.totalFollowers);
            await user.save();
        }
        userMap[u.username] = user;
    }
    console.log(`Ensured ${USERS.length} users.`);

    // Give demo user followed topics so "For you" tabs show immediately
    const demoUser = userMap["demo"];
    const defaultFollowed = ["Technology", "Programming", "Design"].map((n) => topicMap[n]._id);
    if (!demoUser.followedTopics || demoUser.followedTopics.length === 0) {
        demoUser.followedTopics = defaultFollowed;
        await demoUser.save();
    }

    // 3. Blogs + comments
    const seededBlogs = [];
    let createdCount = 0;
    for (let i = 0; i < STORY_SEEDS.length; i++) {
        const [title, subtitle, topics, authorUsername, totalViews, totalLikes] = STORY_SEEDS[i];
        const blogId = slugify(title);
        const author = userMap[authorUsername] || userMap["mayalin"];
        let blog = await Blog.findOne({ blogId });

        if (!blog) {
            const commentCount = i % 3 === 0 ? 2 : 1;
            blog = await Blog.create({
                blogId,
                title,
                subtitle,
                previewImg: `https://picsum.photos/seed/${blogId.slice(0, 24)}/1200/675`,
                topics,
                author: author._id,
                content: makeContent(title, subtitle, topics[0]),
                metadata: { totalLikes, totalComments: commentCount, totalViews },
                publishedAt: hoursAgo((i + 1) * 5),
            });
            createdCount++;

            if (!author.blogs.some((id) => id.toString() === blog._id.toString())) {
                author.blogs.push(blog._id);
                await author.save();
            }

            // Seed 1 parent comment (+ optional author reply)
            const commenterUser = USERS[(i + 2) % USERS.length];
            const commenter = userMap[commenterUser.username];
            const cId = `c-${blogId.slice(0, 16)}-1`;
            const existingComment = await Comment.findOne({ commentId: cId });
            if (!existingComment) {
                const parentDoc = await Comment.create({
                    blogId: blog._id,
                    commentId: cId,
                    content: SAMPLE_COMMENTS[i % SAMPLE_COMMENTS.length],
                    commentedBy: commenter._id,
                    isAuthor: commenter._id.toString() === author._id.toString(),
                    commentPath: [cId],
                    isReplied: commentCount === 2,
                    parentComment: null,
                });
                blog.comments.push(parentDoc._id);

                if (commentCount === 2) {
                    const rId = `c-${blogId.slice(0, 16)}-r1`;
                    const replyDoc = await Comment.create({
                        blogId: blog._id,
                        commentId: rId,
                        content: "Appreciate you reading! Glad it was helpful.",
                        commentedBy: author._id,
                        isAuthor: true,
                        commentPath: [cId, rId],
                        isReplied: false,
                        parentComment: cId,
                    });
                    blog.comments.push(replyDoc._id);
                }
                await blog.save();
            }
        }
        seededBlogs.push(blog);
    }
    console.log(`Seeded ${createdCount} new stories (${seededBlogs.length} total).`);

    // 4. Recalculate accurate topic blog counts
    for (const name of TOPIC_NAMES) {
        const count = await Blog.countDocuments({ topics: name });
        await Topic.updateOne({ name }, { totalBlogs: count });
    }

    // 5. Seed Recently Viewed & Like for demo user
    const existingViews = await View.countDocuments({ user: demoUser._id });
    if (existingViews < 5) {
        const targets = seededBlogs.slice(0, 5);
        for (let i = 0; i < targets.length; i++) {
            const exists = await View.findOne({ blogId: targets[i]._id, user: demoUser._id });
            if (!exists) {
                await View.create({
                    blogId: targets[i]._id,
                    user: demoUser._id,
                    viewedAt: hoursAgo(i + 1),
                });
            }
        }
        console.log("Ensured recently viewed stories for demo user.");
    }

    const existingLikes = await Like.countDocuments({ likedBy: demoUser._id });
    if (existingLikes === 0 && seededBlogs[0]) {
        await Like.create({
            blogId: seededBlogs[0]._id,
            likedBy: demoUser._id,
        });
    }

    // 6. Seed sample Publications / Multi-part Series
    const sampleSeries = [
        {
            slug: "pragmatic-engineering",
            title: "Pragmatic Engineering",
            description: "Practical essays on databases, monoliths, APIs, and building software that lasts.",
            owner: userMap["danielokafor"]._id,
            storySlugs: [
                "why-boring-databases-still-win-in-production",
                "when-to-split-a-monolith-and-when-not-to",
                "notes-on-building-software-that-lasts-ten-years",
            ],
        },
        {
            slug: "calm-design-guide",
            title: "Calm Design & Typography",
            description: "A multi-part series on building readable, uncluttered interfaces for the modern web.",
            owner: userMap["priyasharma"]._id,
            storySlugs: [
                "designing-calm-interfaces-for-focused-reading",
                "building-a-design-system-with-just-three-tokens",
                "typography-rules-every-developer-should-know",
            ],
        },
    ];

    for (const s of sampleSeries) {
        const existingSeries = await Series.findOne({ slug: s.slug });
        if (!existingSeries) {
            const matched = await Blog.find({ blogId: { $in: s.storySlugs } });
            const orderedIds = s.storySlugs
                .map((sl) => matched.find((m) => m.blogId === sl)?._id)
                .filter(Boolean);
            await Series.create({
                slug: s.slug,
                title: s.title,
                description: s.description,
                owner: s.owner,
                stories: orderedIds,
            });
            console.log(`Created series: ${s.title} (${orderedIds.length} parts)`);
        }
    }

    console.log("Seed complete.");
    await mongoose.disconnect();
}

seed().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
});
