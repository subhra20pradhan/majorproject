const express = require("express");
const router = express.Router();

//posts
// Index 
router.get("/", (req, res) => {
    res.send("get for posts");
});

//show 
router.get("/:id", (req, res) => {
    res.send("get for show posts id");
});

// post 
router.post("/:id", (req, res) => {
    res.send("post for posts");
});

// delete 
router.delete("/", (req, res) => {
    res.send("delete for posts id");
});

module.exports = router;