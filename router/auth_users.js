const express = require('express');
const jwt = require('jsonwebtoken');
let books = require('./booksdb.js');
const regd_users = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'access';
let users = [];

const isValid = (username) => {
  return typeof username === 'string' && username.trim().length > 0 && !users.some((user) => user.username === username);
};

const authenticatedUser = (username, password) => {
  return users.some((user) => user.username === username && user.password === password);
};

// Only registered users can login
regd_users.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  if (!authenticatedUser(username, password)) {
    return res.status(401).json({ message: 'Invalid login. Check username and password' });
  }

  const accessToken = jwt.sign({ data: username }, JWT_SECRET, { expiresIn: 60 * 60 });
  req.session.authorization = { accessToken, username };
  return res.status(200).json({ message: 'User logged in successfully', accessToken });
});

// Add or update a book review
regd_users.put('/auth/review/:isbn', (req, res) => {
  const isbn = req.params.isbn;
  const review = req.query.review || req.body?.review;
  const username = req.session?.authorization?.username;

  if (!username) {
    return res.status(401).json({ message: 'User not logged in!' });
  }
  if (!books[isbn]) {
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
  }
  if (!review) {
    return res.status(400).json({ message: 'Review query parameter or body field is required!' });
  }
  if (!books[isbn].reviews || typeof books[isbn].reviews !== 'object') {
    books[isbn].reviews = {};
  }

  books[isbn].reviews[username] = review;
  return res.status(200).json({
    message: 'Review added successfully',
    review: books[isbn].reviews[username],
    reviews: books[isbn].reviews,
  });
});

// Delete a book review belonging to the logged-in user
regd_users.delete('/auth/review/:isbn', (req, res) => {
  const isbn = req.params.isbn;
  const username = req.session?.authorization?.username;

  if (!username) {
    return res.status(401).json({ message: 'User not authenticated' });
  }
  if (!books[isbn]) {
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
  }

  const reviews = books[isbn].reviews || {};
  if (!Object.prototype.hasOwnProperty.call(reviews, username)) {
    return res.status(404).json({
      message: `No review found for ISBN ${isbn} by user ${username}`,
    });
  }

  delete reviews[username];
  return res.status(200).json({
    message: `Review for ISBN ${isbn} by ${username} deleted`,
    reviews,
  });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;