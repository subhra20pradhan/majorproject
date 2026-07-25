const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require('../utils/wrapasync.js');
const ExpressError = require("../utils/expressError.js");
const { listingSchema, reviewSchema } = require("../schema.js");
const Review = require("../models/reviews.js");
const Listing = require("../models/listing.js");
const { validateReview, isLoggedIn, isauthor } = require("../middleware.js");

//reviews
//post route
router.post("/", validateReview, isLoggedIn, wrapAsync(async (req, res) => {
    let listing = await Listing.findById(req.params.id);
    let newReview = new Review(req.body.review);
    newReview.author = req.user._id;
    // newReview.listing = listing._id;
    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();
    req.flash("success", "New Review Created");
    console.log("new review saved");
    res.redirect(`/listings/${listing._id}`);
}));

//delete reviews
router.delete("/:reviewId", isLoggedIn,
    isauthor,
    wrapAsync(async (req, res) => {
        let { id, reviewId } = req.params;
        await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
        await Review.findByIdAndDelete(reviewId);
        req.flash("success", "Review Deleted");
        console.log("review deleted");
        res.redirect(`/listings/${id}`);
    }));

module.exports = router;