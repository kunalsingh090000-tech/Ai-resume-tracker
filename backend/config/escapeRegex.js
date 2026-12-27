// Search text goes into a MongoDB $regex, so it must be matched literally.
module.exports = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
