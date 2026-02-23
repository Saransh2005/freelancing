const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const commentSchema = new Schema({
    productId: { type: mongoose.Types.ObjectId, required: true, ref: 'Product' },
    userId: { type: mongoose.Types.ObjectId, required: true, ref: 'User' },
    userName: { type: String, required: true },
    text: { type: String, required: true },
    timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Comment', commentSchema);
