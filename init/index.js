const path = require("path");
require("dotenv").config({
    path: path.join(__dirname, "../.env"),
});

const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const Review = require("../models/reviews.js");
const User = require("../models/user.js");

const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/wonderlust";

async function main() {
    console.log("MONGO_URL:", MONGO_URL);
    await mongoose.connect(MONGO_URL);
}

const categories = ["Trending", "Rooms", "Iconic Cities", "Mountains", "Castles", "Amazing Pools", "Camping", "Farms", "Arctic", "Domes", "Boats"];

const reviewComments = [
    "Amazing place, highly recommended!",
    "Had a wonderful time. The host was very responsive.",
    "Beautiful location but a bit hard to find.",
    "Clean, cozy, and perfectly located.",
    "Great value for money. We will definitely come back.",
    "Stunning views from the balcony. Unforgettable experience.",
    "The amenities were top-notch and exactly as described.",
    "A lovely getaway! The place was spotless and inviting.",
    "Decent place, but could use some minor maintenance.",
    "Absolutely breathtaking scenery. The house is a gem.",
    "Perfect for a weekend retreat.",
    "The neighborhood was quiet and peaceful.",
    "We loved the interior design and comfortable beds.",
    "Host was extremely accommodating and friendly.",
    "Exceeded our expectations in every way."
];



const initDB = async () => {
    await Listing.deleteMany({});
    await Review.deleteMany({});

    // Create a default user
    let user = await User.findOne({ username: "wanderer" });
    if (!user) {
        let newUser = new User({ email: "wanderer@example.com", username: "wanderer" });
        user = await User.register(newUser, "password123");
    }

    let user2 = await User.findOne({ username: "travel_bug" });
    if (!user2) {
        let newUser = new User({ email: "travelbug@example.com", username: "travel_bug" });
        user2 = await User.register(newUser, "password123");
    }

    const users = [user, user2];

    for (let obj of initData.data) {
        // Create Listing
        let newListing = new Listing({
            ...obj,
            owner: user._id, // Assign to the first user
            category: categories[Math.floor(Math.random() * categories.length)]
        });

        // Generate 1-3 random reviews
        let numReviews = Math.floor(Math.random() * 3) + 1;
        for (let i = 0; i < numReviews; i++) {
            let randomComment = reviewComments[Math.floor(Math.random() * reviewComments.length)];
            let randomRating = Math.floor(Math.random() * 3) + 3; // 3 to 5 stars
            let randomUser = users[Math.floor(Math.random() * users.length)];

            let newReview = new Review({
                comment: randomComment,
                rating: randomRating,
                author: randomUser._id
            });
            await newReview.save();
            newListing.reviews.push(newReview._id);
        }

        await newListing.save();
    }

    console.log("data was initialized with reviews");
    mongoose.connection.close();
};

main()
    .then(async () => {
        console.log("connected to DB");
        await initDB();
    })
    .catch((err) => {
        console.error("Database initialization failed:", err);
        process.exit(1);
    });
