// const mongoose = require('mongoose');

// const chatSchema = new mongoose.Schema({
//     members:{
//         type: [
//             {type: mongoose.Schema.Types.ObjectId, ref: 'users'} 
//         ]
//     },
//     lastMessage: {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: 'messages'
//     },

//     unreadMessageCount: {
//         type: Number,
//         default: 0
//     }
//     },{timestamps: true});



// module.exports = mongoose.model('chats', chatSchema);





const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
    members: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    }],
    isGroup: {
        type: Boolean,
        default: false,
        index: true
    },
    groupInfo: {
        name: String,
        description: String,
        icon: String,
        admin: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'users'
        },
        members: [{
            userId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'users'
            },
            joinedAt: {
                type: Date,
                default: Date.now
            },
            role: {
                type: String,
                enum: ['admin', 'member'],
                default: 'member'
            }
        }],
        settings: {
            editMessageTime: {
                type: Number,
                default: 900000
            },
            canAddMembers: {
                type: Boolean,
                default: true
            },
            canSendMedia: {
                type: Boolean,
                default: true
            }
        }
    },
    lastMessage: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Messages'
    },
    unreadCounts: {
        type: Map,
        of: Number,
        default: new Map()
    },
    pinnedMessages: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Messages'
    }],
    mutedTill: Date,
    wallpaper: {
        type: String,
        default: null
    },
    archived: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

chatSchema.index({ members: 1 });
chatSchema.index({ isGroup: 1 });
chatSchema.index({ updatedAt: -1 });

module.exports = mongoose.model('chats', chatSchema);