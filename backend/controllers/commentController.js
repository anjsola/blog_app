// import { prisma } from "../lib/prisma.js"; // ES6 module syntax
const { prisma } = require("../lib/prisma");

// GET /posts/:postId/comments
//get all comments for a specific published post
async function getComments(req, res) {
    const { postId } = Number(req.params.postId);

    if (!Number.isInteger(postId) || postId <= 0) {
        return res.status(400).json({ error: "Invalid post ID" });
    }
    try {
        //only retrieve comments for published posts
        const post = await prisma.post.findUnique({
            where: { id: parseInt(postId) },
            select: { id: true, published: true }
        });
        if (!post || !post.published) {
            return res.status(404).json({ error: "Post not found or not published" });
        }
        const comments = await prisma.comment.findMany({
            where: { postId: parseInt(postId) },
            include: {
                user: { 
                    select: { 
                        id: true, username: true } } // include the post information
            },
            orderBy: {
                createdAt: 'desc' // order by creation date, newest first
            }
        });
        res.json(comments);
    } catch (error) {
      console.error(error);
        res.status(500).json({ error: "Failed to retrieve comments" });
    }
}

// POST /posts/:postId/comments
async function addComment(req, res) {
    const { postId } = req.params;
    const { content } = req.body;

    if (!Number.isInteger(postId) || postId <= 0) {
        return res.status(400).json({ error: "Invalid post ID" });
    }

    if (!content || content.trim() === "") {
        return res.status(400).json({ error: "Content is required" });
    }

    try {
        const post = await prisma.post.findUnique({
            where: { id: parseInt(postId) },
            select: { id: true, published: true }
        });
        if (!post || !post.published) {
            return res.status(404).json({ error: "Post not found or not published" });
        }
        const comment = await prisma.comment.create({
            data: {
                content,
                postId: parseInt(postId),
                userId: req.user.id // assuming req.user is set by authentication middleware
            }, 
            include: {
                user: { select: { id: true, username: true } } // include the user information
            }
        });
        res.status(201).json(comment);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to create comment" });
    }
}

// PUT /posts/:postId/comments/:commentId
async function updateComment(req, res) {
    const { postId } = Number(req.params.postId);
    const { commentId } = Number(req.params.commentId);
    const { content } = req.body;

    if (!Number.isInteger(postId) || postId <= 0 || !Number.isInteger(commentId) || commentId <= 0) {
        return res.status(400).json({ error: "Invalid post or comment ID" });
    }
    if (!content || content.trim() === "") {
        return res.status(400).json({ error: "Content is required" });
    }
    try {
        const comment = await prisma.comment.findUnique({
            where: { id: parseInt(commentId) },
            include: {
                post: { select: { id: true, authorId: true } }
            }
        });
        if (!comment || comment.postId !== parseInt(postId)) {
            return res.status(404).json({ error: "Comment not found" });
        }

        const isCommentAuthor = comment.userId === req.user.id;
        const isPostAuthor = comment.post.authorId === req.user.id;
        
        if (!isCommentAuthor && !isPostAuthor) {
            return res.status(403).json({ error: "Unauthorized to update this comment" });
        }

        const updatedComment = await prisma.comment.update({
            where: { id: parseInt(commentId) },
            data: { content: content.trim()},  
            include: {
                user: { select: { id: true, username: true } } // include the user information
            }
        });
        res.json(updatedComment);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to update comment" });
    }
}

// DELETE /posts/:postId/comments/:commentId
async function deleteComment(req, res) {
    const { postId } = Number(req.params.postId);
    const { commentId } = Number(req.params.commentId);

    if (!Number.isInteger(postId) || postId <= 0 || !Number.isInteger(commentId) || commentId <= 0) {
        return res.status(400).json({ error: "Invalid post or comment ID" });
    }

    try {
        const comment = await prisma.comment.findUnique({
            where: { id: parseInt(commentId) },
            include: {
                post: { select: { id: true, authorId: true } }
            }
        });

        if (!comment || comment.postId !== parseInt(postId)) {
            return res.status(404).json({ error: "Comment not found" });
        }

        const isCommentAuthor = comment.userId === req.user.id;
        const isPostAuthor = comment.post.authorId === req.user.id;

        if (!isCommentAuthor && !isPostAuthor) {
            return res.status(403).json({ error: "You are not authorized to delete this comment" });
        }

        await prisma.comment.delete({
            where: { id: parseInt(commentId) }
        });
    res.json({ message: "Comment deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete comment" });
  }
}

module.exports = {
    getComments,
    addComment,
    updateComment,
    deleteComment
};    
  