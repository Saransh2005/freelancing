const HttpError = require("../models/http-error");
const Message = require("../models/message");
const User = require("../models/user");

const getMessages = async (req, res, next) => {
    const { userId, contactId } = req.params;

    let messages;
    try {
        messages = await Message.find({
            $or: [
                { sender: userId, receiver: contactId },
                { sender: contactId, receiver: userId }
            ]
        }).sort('timestamp');
    } catch (err) {
        return next(new HttpError('Fetching messages failed.', 500));
    }

    res.json({ messages: messages.map(m => m.toObject({ getters: true })) });
};

const sendMessage = async (req, res, next) => {
    const { sender, receiver, message } = req.body;

    const newMessage = new Message({
        sender,
        receiver,
        message,
        timestamp: new Date()
    });

    try {
        await newMessage.save();
    } catch (err) {
        return next(new HttpError('Sending message failed.', 500));
    }

    res.status(201).json({ message: newMessage.toObject({ getters: true }) });
};

const getConversations = async (req, res, next) => {
    const { userId } = req.params;

    try {
        // Find unique contacts a user has interacted with
        const sentMessages = await Message.find({ sender: userId }).distinct('receiver');
        const receivedMessages = await Message.find({ receiver: userId }).distinct('sender');

        const contactIds = [...new Set([...sentMessages, ...receivedMessages])];
        const contacts = await User.find({ _id: { $in: contactIds } }, 'name email image role');

        res.json({ contacts: contacts.map(c => c.toObject({ getters: true })) });
    } catch (err) {
        return next(new HttpError('Fetching conversations failed.', 500));
    }
};

exports.getMessages = getMessages;
exports.sendMessage = sendMessage;
exports.getConversations = getConversations;
