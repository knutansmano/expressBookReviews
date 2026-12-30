const express = require('express');
const axios = require('axios');
let books = require('./booksdb.js');
let isValid = require('./auth_users.js').isValid;
let users = require('./auth_users.js').users;
const public_users = express.Router();

const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';

const doesExist = (username) => {
  return users.some((user) => user.username === username);
};

// Register a new user
public_users.post('/register', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ message: 'Invalid username or password!' });
  }
  if (typeof isValid === 'function' && !isValid(username)) {
    return res.status(409).json({ message: 'Username is invalid or already exists' });
  }
  if (doesExist(username)) {
    return res.status(409).json({ message: 'User already exists' });
  }

  users.push({ username, password });
  return res.status(201).json({ message: 'User Registered!' });
});

// Task 1: Get the book list available in the shop
public_users.get('/', function (req, res) {
  return res.status(200).send(JSON.stringify({ books }, null, 4));
});

// Task 2: Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if (!book) {
    return res.status(404).json({ message: 'Book Not Found' });
  }
  return res.status(200).send(JSON.stringify({ book }, null, 4));
});

// Task 3: Get book details based on author
public_users.get('/author/:author', function (req, res) {
  const target = req.params.author.toLowerCase();
  const matchingBooks = Object.entries(books)
    .filter(([, book]) => book.author && book.author.toLowerCase() === target)
    .map(([isbn, book]) => ({ isbn, ...book }));

  if (matchingBooks.length === 0) {
    return res.status(404).json({ message: 'No books found for this author!' });
  }
  return res.status(200).send(JSON.stringify({ matchingBooks }, null, 4));
});

// Task 4: Get all books based on title
public_users.get('/title/:title', function (req, res) {
  const target = req.params.title.toLowerCase();
  const matchingBooks = Object.entries(books)
    .filter(([, book]) => book.title && book.title.toLowerCase() === target)
    .map(([isbn, book]) => ({ isbn, ...book }));

  if (matchingBooks.length === 0) {
    return res.status(404).json({ message: 'Book not Found!' });
  }
  return res.status(200).send(JSON.stringify({ matchingBooks }, null, 4));
});

// Task 5: Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if (!book) {
    return res.status(404).json({ message: 'Book not found!' });
  }
  return res.status(200).send(JSON.stringify(book.reviews || {}, null, 4));
});

// Task 10: Get all books using Axios async/await
public_users.get('/async/books', async (req, res) => {
  try {
    const response = await axios.get(`${BASE_URL}/`);
    return res.status(200).send(
      typeof response.data === 'string'
        ? response.data
        : JSON.stringify(response.data, null, 4)
    );
  } catch (err) {
    const status = err.response?.status || 500;
    return res.status(status).json({
      message: 'Error fetching book list',
      error: err.message,
    });
  }
});

// Task 11: Get book details by ISBN using Axios async/await
public_users.get('/async/isbn/:isbn', async (req, res) => {
  const { isbn } = req.params;
  try {
    const response = await axios.get(`${BASE_URL}/isbn/${encodeURIComponent(isbn)}`);
    return res.status(200).send(
      typeof response.data === 'string'
        ? response.data
        : JSON.stringify(response.data, null, 4)
    );
  } catch (err) {
    const status = err.response?.status || 500;
    return res.status(status).json({
      message: `Error fetching book for ISBN ${isbn}`,
      error: err.message,
    });
  }
});

// Task 12: Get book details by author using Axios async/await
public_users.get('/async/author/:author', async (req, res) => {
  const { author } = req.params;
  try {
    const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
    return res.status(200).send(
      typeof response.data === 'string'
        ? response.data
        : JSON.stringify(response.data, null, 4)
    );
  } catch (err) {
    const status = err.response?.status || 500;
    return res.status(status).json({
      message: `Error fetching books for author ${author}`,
      error: err.message,
    });
  }
});

// Task 13: Get book details by title using Axios async/await
public_users.get('/async/title/:title', async (req, res) => {
  const { title } = req.params;
  try {
    const response = await axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`);
    return res.status(200).send(
      typeof response.data === 'string'
        ? response.data
        : JSON.stringify(response.data, null, 4)
    );
  } catch (err) {
    const status = err.response?.status || 500;
    return res.status(status).json({
      message: `Error fetching books for title ${title}`,
      error: err.message,
    });
  }
});

module.exports.general = public_users;

