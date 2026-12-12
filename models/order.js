const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    items: [
        {
            product: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Product',
                required: true
            },

            merchant: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Merchant',
                required: true
            },

            productName: {
                type: String,
                required: true
            },

            quantity: {
                type: Number,
                required: true,
                min: 1
            },

            price: {
                type: Number,
                required: true,
                min: 0
            },

            itemStatus: {
                type: String,
                enum: [
                    'pending',
                    'processing',
                    'shipped',
                    'delivered',
                    'cancelled'
                ],
                default: 'pending'
            },

            paymentReceived: {
                type: Boolean,
                default: false
            }
        }
    ],

    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },

    shippingAddress: {

        fullName: String,
        email: String,
        phone: String,
        address: String,
        city: String,
        state: String,
        country: String

    },

    paymentMethod: {
        type: String,
        enum: ['pay_on_delivery'],
        default: 'pay_on_delivery'
    },

    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed', 'refunded', 'cancelled'],
        default: 'pending'
    },

    orderStatus: {
        type: String,
        enum: [
            'pending',
            'processing',
            'shipped',
            'delivered',
            'cancelled'
        ],
        default: 'pending'
    }

}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);