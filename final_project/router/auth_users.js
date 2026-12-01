const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username)=>{ //returns boolean
//write code to check is the username is valid
}

const authenticatedUser = (username,password)=>{ //returns boolean
//write code to check if username and password match the one we have in records.
}

//only registered users can login
regd_users.post("/login", (req,res) => {
    // Retrieve the username and password from the request
    const username = req.body.username;
    const password = req.body.password;

    // Check if the username or password is missing
    if (!username || !password) {
        return res.status(400).json({
            message: "Username and password are required"
        });
    }

    // Check if the credentials match a registered user
    const user = users.find((user) =>
        user.username === username && user.password === password
    );

    // Return an error if the credentials are invalid
    if (!user) {
        return res.status(401).json({
            message: "Invalid username or password"
        });
    }

    // Generate a JWT access token
    const accessToken = jwt.sign(
        { username: username },
        "access",
        { expiresIn: "1h" }
    );

    // Store the access token and username in the session
    req.session.authorization = {
        accessToken: accessToken,
        username: username
    };

    // Return a successful login message
    return res.status(200).json({
        message: "User successfully logged in"
    });
});

// Add a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
    // Retrieve the ISBN from the request parameters
    const isbn = req.params.isbn;

    // Retrieve the review from the request query
    const review = req.query.review;

    // Retrieve the username from the session
    const username = req.session.authorization.username;

    // Check if the book exists
    if (!books[isbn]) {
        return res.status(404).json({
            message: "Book not found"
        });
    }
    // Check if a review was provided
    if (!review) {
        return res.status(400).json({
            message: "Review is required"
        });
    }
    // Add or update the review for the logged-in user
    books[isbn].reviews[username] = review;

    // Return a successful response
    return res.status(200).json({
        message: "Review successfully added or updated",
        reviews: books[isbn].reviews
    });
});

// Delete a book review
regd_users.delete("/auth/review/:isbn", (req, res) => {
    // Retrieve the ISBN from the request parameters
    const isbn = req.params.isbn;

    // Retrieve the username from the session
    const username = req.session.authorization.username;

    // Check if the book exists
    if (!Object.prototype.hasOwnProperty.call(books, isbn)) {
        return res.status(404).json({
            message: "Book not found"
        });
    }
    // Check if the user has a review for this book
    if (!Object.prototype.hasOwnProperty.call(books[isbn].reviews, username)) {
        return res.status(404).json({
            message: "No review for this user"
        });
    }
    // Delete only the logged-in user's review
    delete books[isbn].reviews[username];

    // Return a successful response
    return res.status(200).json({
        message: "Review successfully deleted",
        reviews: books[isbn].reviews
    });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
