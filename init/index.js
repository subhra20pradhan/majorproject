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

const defaultImageUrl = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80";

const imageRules = [
    { test: /(beach|coast|ocean|island|shore|pool|maldives|bali|phuket|greece|costa rica|cancun|miami|fiji)/i, url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80" },
    { test: /(mountain|ski|snow|aspen|banff|alps|montana|lake|cabin|retreat)/i, url: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80" },
    { test: /(city|downtown|loft|apartment|tokyo|new york|boston|los angeles|urban)/i, url: "https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=800&q=80" },
    { test: /(castle|villa|historic|brownstone|canal|tuscany|scotland|amsterdam|florence|royal)/i, url: "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=800&q=80" },
    { test: /(treehouse|forest|nature|eco|camp|camping|wild)/i, url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80" },
    { test: /(safari|serengeti|africa|wildlife)/i, url: "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=800&q=80" },
    { test: /(desert|dubai|oasis)/i, url: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80" },
    { test: /(farm|rural|cottage|thatched|cotswolds|garden)/i, url: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80" }
];

function getRelevantImage(listing) {
    const text = `${listing.title || ""} ${listing.description || ""}`.toLowerCase();
    const matchedRule = imageRules.find((rule) => rule.test.test(text));
    return matchedRule ? matchedRule.url : listing.image?.url || defaultImageUrl;
}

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
            image: {
                ...obj.image,
                url: getRelevantImage(obj)
            },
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
