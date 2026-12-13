const express = require("express");
const router = express.Router();
const Post = require("../models/Post.js");
const protect = require("../middleware/authMiddleware.js");
const {body, validationResult} = require('express-validator');
const { uploadImage } = require("../middleware/uploadMiddleware.js");
const validateObjectId = require("../middleware/validateObjectId.js")
const MAX_LIMIT = 100;
const MAX_SEARCH_LENGTH = 100;

// Treat user input as literal text, not a regex pattern.
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const {
    createPost,
    deletePost,
    updatePost,
} = require("../controllers/postController");

// get all posts
router.get("/", async (req, res) => {
    try {
        const page   = Math.max(parseInt(req.query.page) || 1, 1);
        const limit  = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), MAX_LIMIT);

        const skip   = (page - 1) * limit;
        const search = typeof req.query.search === "string"
            ? req.query.search.trim().slice(0, MAX_SEARCH_LENGTH)
            : "";


        const query = search
            ? {
                $or: [
                    { title:       { $regex: escapeRegex(search), $options: "i" } },
                    { description: { $regex: escapeRegex(search), $options: "i" } },
                    { category:    { $regex: escapeRegex(search), $options: "i" } },
                ],
              }
            : {};

        const total = await Post.countDocuments(query);
        const posts = await Post.find(query)
            .populate("user", "username")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.status(200).json({
            posts,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalPosts: total,
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

//get single post

router.get("/:id", validateObjectId, async (req, res) => {
    try{
        const post = await Post.findById(req.params.id)
            .populate("user", "username");
        if(!post){
            return res.status(404).json({
                message: "post not found",
            })
        }
        res.status(200).json(post);
    }
    catch(error){
        res.status(500).json({
            message: error.message,
        });
    }
})

//create post
router.post("/", protect,
    uploadImage,
    [
        body('title').trim().notEmpty().withMessage("Title is required")
        .isLength({ max: 200 }).withMessage("Title must be 200 characters or fewer"),
        body('content').isString().withMessage("Content is required").custom((value) => {
            const text = value
                .replace(/<[^>]*>/g, "")
                .replace(/&nbsp;/g, " ")
                .trim();
            if (!text) throw new Error("Content cannot be empty");
            return true;
        }),
        body('category').trim().notEmpty().withMessage("Category is required"),
    ]
    ,createPost);

//delete post
router.delete("/:id", validateObjectId, protect, deletePost);

//update post
router.put(
    "/:id",
    validateObjectId,
    protect,
    uploadImage,
    updatePost,
);
module.exports = router;