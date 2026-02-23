const HttpError = require("../models/http-error");
const Comment = require("../models/comment");
const Product = require("../models/product");

const getCommentsByProduct = async (req, res, next) => {
    const productId = req.params.pid;

    let comments;
    try {
        comments = await Comment.find({ productId }).sort({ timestamp: -1 });
    } catch (err) {
        return next(new HttpError('Fetching comments failed.', 500));
    }

    res.json({ comments: comments.map(c => c.toObject({ getters: true })) });
};

const addComment = async (req, res, next) => {
    const { productId, userId, userName, text } = req.body;

    const newComment = new Comment({
        productId,
        userId,
        userName,
        text,
        timestamp: new Date()
    });

    try {
        await newComment.save();
    } catch (err) {
        return next(new HttpError('Adding comment failed.', 500));
    }

    res.status(201).json({ comment: newComment.toObject({ getters: true }) });
};

exports.getCommentsByProduct = getCommentsByProduct;
exports.addComment = addComment;
