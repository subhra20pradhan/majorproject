// const express = require("express");
// const app = express();
// const users = require("./routes/user.js");
// const posts = require("./routes/post.js");
// const cookieParser = require("cookie-parser");


// app.use(cookieParser("secretkey"));

// app.get("/getsignedcookies", (req, res) => {
//     res.cookie("name", "anonymous", { signed: true });
//     res.send("signed cookie sent");
// })

// app.get("/verifycookie", (req, res) => {
//     let { name } = req.signedCookies;
//     console.log(name);
// })

// app.get("/getcookies", (req, res) => {
//     res.cookie("greet", "hello");
//     res.send("sent cookie set");
// })

// app.get("/greet", (req, res) => {
//     let { name = "anunoymous" } = req.cookies;

//     res.send("hello");
// })

// app.get("/", (req, res) => {
//     console.dir(req.cookies);
//     console.dir(req.session);
//     res.send("hi i am root!");
// })

// app.use("/users", users);
// app.use("/posts", posts);


// app.listen(3000, () => {
//     console.log("Server is running on port 3000");
// })


//express session

const express = require("express");
const app = express();
const users = require("./routes/user.js");
const posts = require("./routes/post.js");
const session = require("express-session");
const flash = require("connect-flash");
const path = require("path");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

const sessionOptions = {
    secret: "mysecretkey",
    resave: false,  // don't save session if unmodified 
    saveUninitialized: true, // save uninitialized session
}

app.use(session(sessionOptions));
app.use(flash());

// app.get("/test", (req, res) => {
//     res.send("test successful");
// });

// app.get("/reqcount", (req, res) => {
//     if (req.session.count) {
//         req.session.count++;
//     } else {
//         req.session.count = 1;
//     }
//     res.send(`you sent request ${req.session.count} times`);
// });

app.get("/register", (req, res) => {
    let { username = "anonymous" } = req.query;
    req.session.username = username;

    if (username === "anonymous") {
        req.flash("error", "You must provide a username.");
    } else {
        req.flash("success", `Welcome ${username}! Your session has been created.`);
    }
    res.redirect("/hello");
});

app.get("/hello", (req, res) => {
    res.locals.successMsg = req.flash("success");
    res.locals.errorMsg = req.flash("error");
    res.render("page.ejs", { username: req.session.username, msg: req.flash("success") });
});

app.listen(3000, () => {
    console.log("Server is running on port 3000");
});