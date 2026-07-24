const express = require("express");
const router = express.Router();

//users
// Index 
router.get("/", (req, res) => {
    res.send("get for users");
});

//show 
router.get("/:id", (req, res) => {
    res.send("get for show users id");
});

// post 
router.post("/:id", (req, res) => {
    res.send("post for users");
});

// delete 
router.delete("/", (req, res) => {
    res.send("delete for users id");
});

module.exports = router;