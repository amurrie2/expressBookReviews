const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();


public_users.post("/register", (req,res) => {
    // Retrieve the username and password from the request body
    const username = req.body.username;
    const password = req.body.password;

    // Check if the username or password is missing
    if (!username || !password) {
        return res.status(400).json({
            message: "Username and password are required"
        });
    }

    // Check if the username already exists
    if (users.some((user) => user.username === username)) {
        return res.status(409).json({
            message: "Username already exists"
        });
    }

    // Add the new user to the users array
    users.push({
        username: username,
        password: password
    });

    // Return a successful registration message
    return res.status(201).json({
        message: "User successfully registered"
    });
});

// Get the book list available in the shop
public_users.get('/',function (req, res) {
  // Return all available books in a readable JSON format
  return res.status(200).send(JSON.stringify(books, null, 4));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn',function (req, res) {
    // Retrieve the ISBN from the request parameters
    const isbn = req.params.isbn;

    // Check if the book exists
    if (books[isbn]) {
        return res.status(200).send(JSON.stringify(books[isbn], null, 4));
    }

    // Return an error if the book doesn't exist
    return res.status(404).json({message: "Book not found"});
 });
  
// Get book details based on author
public_users.get('/author/:author',function (req, res) {
    // Retrieve the author from the request parameters
    const author = req.params.author;

    // Create an object to store matching books
    let matchingBooks = {};

    // Obtain all the ISBN keys
    const keys = Object.keys(books);

    // Iterate through the books
    keys.forEach((isbn) => {
        // Check if the author's name matches
        if (books[isbn].author === author) {
            matchingBooks[isbn] = books[isbn];
        }
    });

    // Check if any matching books were found
    if (Object.keys(matchingBooks).length === 0) {
        return res.status(404).json({message: "No books found for this author"});
    }

    // Return all matching books
    return res.status(200).send(JSON.stringify(matchingBooks, null, 4));
});

// Get all books based on title
public_users.get('/title/:title',function (req, res) {
    // Retrieve the title from the request parameters
    const title = req.params.title;

    // Create an object to store matching books
    let matchingBooks = {};

    // Obtain all the ISBN keys
    const keys = Object.keys(books);

    // Iterate through the books
    keys.forEach((isbn) => {
        // Check if the book's title matches
        if (books[isbn].title === title) {
            matchingBooks[isbn] = books[isbn];
        }
    });

    // Check if any matching books were found
    if (Object.keys(matchingBooks).length === 0) {
        return res.status(404).json({message: "No books found with this title"});
    }

    // Return all matching books
    return res.status(200).send(JSON.stringify(matchingBooks, null, 4));
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
    // Retrieve the ISBN from the request parameters
    const isbn = req.params.isbn;

    // Check if the book exists
    if (!books[isbn]) {
        return res.status(404).json({message: "Book not found"});
    }

    // Retrieve the reviews for the book
    const reviews = books[isbn].reviews;

    // Check if the book has any reviews
    if (Object.keys(reviews).length === 0) {
        return res.status(200).json({message: "No reviews found for this book."});
    }

    // Return the book reviews
    return res.status(200).send(JSON.stringify(reviews, null , 4));
});
// Task 10: Get all books using async-await and Axios
public_users.get('/async/books', async function (req, res) {
    try {
        // Retrieve all books asynchronously using Axios
        const response = await axios.get('http://localhost:5000/', {
            proxy: false,
            timeout: 5000
        });

        // Return all available books
        return res.status(200).send(
            JSON.stringify(response.data, null, 4)
        );
    } catch (error) {
        // Display the actual error in the server terminal
        console.error("Axios error:", error.message);

        // Handle errors when retrieving books
        return res.status(500).json({
            message: "Error retrieving books"
        });
    }
});

// Task 11: Get books details by ISBN using async-await and Axios
public_users.get('/async/isbn/:isbn', async function (req, res) {
    // Retrieve the ISBN from the request parameters
    const isbn = req.params.isbn;

    try {
        // Retrieve book details asynchronously using Axios
        const response = await axios.get(
            `http://127.0.0.1:5000/isbn/${encodeURIComponent(isbn)}`, {
                proxy: false,
                timeout: 5000
            }
        );
        // Return the book details
        return res.status(200).send(
            JSON.stringify(response.data, null, 4)
        );
    } catch (error) {
        // Display the error in the server terminal
        console.error("Axios error:", error.message);

        // Check if the book was not found
        if (error.response && error.response.status === 404) {
            return res.status(404).json({
                message: "Book not found"
            });
        }
        // Handle other errors
        return res.status(500).json({
            message: " Error retrieving book details"
        });
    }
});

// Task 12: Get book details by author using async-await and Axios
public_users.get('/async/author/:author', async function (req, res) {

    // Retrieve the author from the request parameters
    const author = req.params.author;

    try {
        // Retrieve books by author asynchronously using Axios
        const response = await axios.get(
            `http://127.0.0.1:5000/author/${encodeURIComponent(author)}`, {
                proxy: false,
                timeout: 5000
            }
        );

        // Return all matching books
        return res.status(200).send(
            JSON.stringify(response.data, null, 4)
        );

    } catch (error) {
        // Display the error in the server terminal
        console.error("Axios error:", error.message);

        // Check if no books were found
        if (error.response && error.response.status === 404) {
            return res.status(404).json({
                message: "No books found for this author"
            });
        }

        // Handle other errors
        return res.status(500).json({
            message: "Error retrieving books by author"
        });
    }
});

// Task 13: Get book details by title using async-await and Axios
public_users.get('/async/title/:title', async function (req, res) {

    // Retrieve the title from the request parameters
    const title = req.params.title;

    try {
        // Retrieve books by title asynchronously using Axios
        const response = await axios.get(
            `http://127.0.0.1:5000/title/${encodeURIComponent(title)}`, {
                proxy: false,
                timeout: 5000
            }
        );

        // Return all matching books
        return res.status(200).send(
            JSON.stringify(response.data, null, 4)
        );

    } catch (error) {
        // Display the error in the server terminal
        console.error("Axios error:", error.message);

        // Check if no books were found
        if (error.response && error.response.status === 404) {
            return res.status(404).json({
                message: "No books found with this title"
            });
        }

        // Handle other errors
        return res.status(500).json({
            message: "Error retrieving books by title"
        });
    }
});

module.exports.general = public_users;
