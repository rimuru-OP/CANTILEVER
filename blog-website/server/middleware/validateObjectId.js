// Rejects ids that can't be a MongoDB ObjectId before they reach the database.
const validateObjectId = (req, res, next) => {
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
        return res.status(404).json({ message: "Post not found" });
    }
    next();
};

module.exports = validateObjectId;