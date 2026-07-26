const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapasync.js");
const Listing = require("../models/listing.js");
const { isLoggedIn, isowner, validateListing } = require("../middleware.js");

//Index Route
router.get("/", wrapAsync
    (async (req, res) => {
        let filter = {};
        if (req.query.category) {
            filter.category = req.query.category;
        }
        const allListings = await Listing.find(filter);
        res.render("listings/index.ejs", { allListings });
    }));

//New Route
router.get("/new", isLoggedIn, (req, res) => {

    res.render("listings/new.ejs");
});

//Show Route
router.get("/:id", wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id).
        populate({ path: "reviews", populate: { path: "author" } })
        .populate("owner");
    if (!listing) {
        req.flash("error", "Listing not found");
        return res.redirect("/listings");
    }
    console.log(listing);
    res.render("listings/show.ejs", { listing });
}));

//Create Route
router.post("/", isLoggedIn, validateListing,
    wrapAsync(async (req, res) => {
        const newListing = new Listing(req.body.listing);
        newListing.owner = req.user._id; // Associate the listing with the logged-in user
        await newListing.save();
        req.flash("success", "new Listing Created");
        res.redirect("/listings");
    }));

//Checkout Route (GET)
router.get("/:id/checkout", isLoggedIn, wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing not found");
        return res.redirect("/listings");
    }
    res.render("listings/checkout.ejs", { listing });
}));

//Checkout Route (POST)
router.post("/:id/checkout", isLoggedIn, wrapAsync(async (req, res) => {
    let { id } = req.params;
    // Simulate payment processing...
    req.flash("success", "Payment successful! Your booking is confirmed.");
    res.redirect(`/listings/${id}`);
}));

//Edit Route
router.get("/:id/edit", isLoggedIn, isowner, wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing not found");
        return res.redirect("/listings");
    }
    res.render("listings/edit.ejs", { listing });
}));

//Update Route
router.put("/:id", isLoggedIn,
    isowner,
    validateListing,
    wrapAsync(async (req, res) => {
        let { id } = req.params;
        await Listing.findByIdAndUpdate(id, { ...req.body.listing });
        req.flash("success", "Listing Updated");
        res.redirect(`/listings/${id}`);
    }));

//Delete Route
router.delete("/:id", isLoggedIn, isowner, wrapAsync(async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success", "Listing Deleted");
    res.redirect("/listings");
}));

module.exports = router;