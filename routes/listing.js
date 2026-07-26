const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapasync.js");
const Listing = require("../models/listing.js");
const { isLoggedIn, isowner, validateListing } = require("../middleware.js");

const defaultImageUrl = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80";

const normalizeImage = (image) => {
    if (!image) return { url: defaultImageUrl };
    if (typeof image === "string") return { url: image || defaultImageUrl };
    if (typeof image === "object" && image.url) return { ...image };
    return { url: defaultImageUrl };
};

const normalizeListing = (listing) => {
    if (!listing) return null;
    const plainListing = listing.toObject ? listing.toObject() : listing;
    return { ...plainListing, image: normalizeImage(plainListing.image) };
};

//Index Route
router.get("/", wrapAsync
    (async (req, res) => {
        let filter = {};
        if (req.query.category) {
            filter.category = req.query.category;
        }
        const allListings = await Listing.find(filter);
        const normalizedListings = allListings.map((listing) => normalizeListing(listing));
        res.render("listings/index.ejs", { allListings: normalizedListings });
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
    const normalizedListing = normalizeListing(listing);
    res.render("listings/show.ejs", { listing: normalizedListing });
}));

//Create Route
router.post("/", isLoggedIn, validateListing,
    wrapAsync(async (req, res) => {
        const listingData = { ...req.body.listing };
        listingData.image = normalizeImage(listingData.image);
        const newListing = new Listing(listingData);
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