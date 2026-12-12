const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true,
        minlength: 6
    },

    role: {
        type: String,
        enum: ['customer', 'merchant', 'admin'],
        default: 'customer'
    },

    phone: {
        type: String,
        trim: true,
        default: ''
    },

    address: {
        type: String,
        trim: true,
        default: ''
    },

    city: {
        type: String,
        trim: true,
        default: ''
    },

    state: {
        type: String,
        trim: true,
        default: ''
    },

    country: {
        type: String,
        trim: true,
        default: 'Nigeria'
    },

    isActive: {
        type: Boolean,
        default: true
    },

    wishlist: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product'
    }]

}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);