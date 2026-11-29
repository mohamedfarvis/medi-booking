const Message = require('../models/Message');
const User = require('../models/User');

// @POST /api/chat/send
exports.sendMessage = async (req, res) => {
    try {
        const { receiverId, message } = req.body;
        const senderId = req.user._id;

        const newMessage = await Message.create({
            sender: senderId,
            receiver: receiverId,
            message
        });

        res.status(201).json({ success: true, message: newMessage });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @GET /api/chat/messages/:userId
exports.getMessages = async (req, res) => {
    try {
        const otherUserId = req.params.userId;
        const currentUserId = req.user._id;

        const messages = await Message.find({
            $or: [
                { sender: currentUserId, receiver: otherUserId },
                { sender: otherUserId, receiver: currentUserId }
            ]
        }).sort({ createdAt: 1 });

        // Mark received messages as read
        await Message.updateMany(
            { sender: otherUserId, receiver: currentUserId, status: 'sent' },
            { status: 'read' }
        );

        res.json({ success: true, messages });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @GET /api/chat/conversations
exports.getConversations = async (req, res) => {
    try {
        const userId = req.user._id;

        // Find all unique users the current user has interacted with
        const messages = await Message.find({
            $or: [{ sender: userId }, { receiver: userId }]
        }).sort({ createdAt: -1 });

        const conversationMap = new Map();

        messages.forEach(msg => {
            const otherUserId = msg.sender.toString() === userId.toString()
                ? msg.receiver.toString()
                : msg.sender.toString();

            if (!conversationMap.has(otherUserId)) {
                conversationMap.set(otherUserId, {
                    lastMessage: msg.message,
                    lastTime: msg.createdAt,
                    otherUser: otherUserId,
                    unread: msg.receiver.toString() === userId.toString() && msg.status === 'sent' ? 1 : 0
                });
            } else if (msg.receiver.toString() === userId.toString() && msg.status === 'sent') {
                conversationMap.get(otherUserId).unread += 1;
            }
        });

        // Populate user details for each conversation
        const conversationList = Array.from(conversationMap.values());
        const populatedConversations = await Promise.all(
            conversationList.map(async (conv) => {
                const user = await User.findById(conv.otherUser).select('name role profileImage');
                return { ...conv, otherUser: user };
            })
        );

        res.json({ success: true, conversations: populatedConversations });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
