const jwt = require("jsonwebtoken");
const jwtConfig = require("../config/jwtConfig");

/**
 * Generate JWT Token for a user
 * @param {Object} payload - Data to encode in JWT (e.g., { userId, email })
 * @returns {String} JWT token
 */
const generateToken = (payload) => {
  return jwt.sign(payload, jwtConfig.secret, { expiresIn: jwtConfig.expiresIn });
};

/**
 * Format a standard API response
 * @param {Object} res - Express Response Object
 * @param {Number} statusCode - HTTP Status Code
 * @param {Boolean} success - Success or Failure
 * @param {String} message - Response Message
 * @param {Object} [data] - Additional data to return
 */
const sendResponse = (res, statusCode, success, message, data = null) => {
  const response = { success, message };
  if (data) response.data = data;
  return res.status(statusCode).json(response);
};

/**
 * Remove sensitive fields before sending user to client
 * @param {Object} user - User object from DB
 * @returns {Object} safe user object
 */
const sanitizeUser = (user) => {
  if (!user) return null;
  const { password, ...safeUser } = user;
  return safeUser;
};

module.exports = {
  generateToken,
  sendResponse,
  sanitizeUser,
};