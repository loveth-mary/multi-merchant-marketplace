require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/user');
const Product = require('../models/product');
const Category = require('../models/category');

async function setupAdmin() {
try {
await mongoose.connect(process.env.MONGODB_URI);

    console.log('Connected to MongoDB.');

    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password) {
        throw new Error(
            'Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in your environment.'
        );
    }

    if (password.length < 12) {
        throw new Error(
            'Administrator password must contain at least 12 characters.'
        );
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingAdmin = await User.findOne({
        role: 'admin'
    });

    const hashedPassword = await bcrypt.hash(password, 12);

    if (existingAdmin) {

        existingAdmin.name = name;
        existingAdmin.email = normalizedEmail;
        existingAdmin.password = hashedPassword;
        existingAdmin.isActive = true;

        await existingAdmin.save();

        console.log('Administrator details and password updated.');

    } else {

        await User.create({
            name,
            email: normalizedEmail,
            password: hashedPassword,
            role: 'admin',
            isActive: true
        });

        console.log('Administrator account created.');
    }

    // Import categories already used by products.
    const existingCategories = await Product.distinct('category');

    let imported = 0;

    for (const categoryName of existingCategories) {

        if (!categoryName || !categoryName.trim()) {
            continue;
        }

        const result = await Category.updateOne(
            { name: categoryName.trim() },
            {
                $setOnInsert: {
                    name: categoryName.trim(),
                    description: '',
                    isActive: true
                }
            },
            { upsert: true }
        );

        if (result.upsertedCount > 0) {
            imported++;
        }
    }

    console.log(
        `${imported} existing categories imported or already present.`
    );

    console.log('Admin setup completed.');

} catch (error) {

    console.error('Admin setup failed:', error.message);

    process.exitCode = 1;

} finally {

    await mongoose.disconnect();

}

}

setupAdmin();