// Operational error with an HTTP status code. Thrown anywhere, handled centrally.
class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(msg = 'অনুরোধটি সঠিক নয়', details) {
    return new ApiError(400, msg, details);
  }
  static unauthorized(msg = 'অননুমোদিত প্রবেশ') {
    return new ApiError(401, msg);
  }
  static forbidden(msg = 'অ্যাক্সেস নিষিদ্ধ') {
    return new ApiError(403, msg);
  }
  static notFound(msg = 'তথ্য খুঁজে পাওয়া যায়নি') {
    return new ApiError(404, msg);
  }
  static conflict(msg = 'তথ্যটি ইতিমধ্যে বিদ্যমান') {
    return new ApiError(409, msg);
  }
}

module.exports = ApiError;
