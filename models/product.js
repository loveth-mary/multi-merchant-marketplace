const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({

    merchant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Merchant',
        required: true
    },

    name: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    category: {
        type: String,
        required: true,
        trim: true
    },

    images: [{
        type: String
    }],

    stock: {
        type: Number,
        required: true,
        default: 0,
        min: 0
    },

    isActive: {
        type: Boolean,
        default: true
    },

    isFeatured: {
        type: Boolean,
        default: false
    },

    featuredUntil: {
        type: Date,
        default: null
    }

}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);