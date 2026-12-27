const mongoose = require('mongoose');
const dns = require('dns');

const connectDB = async () => {
  try {
    // Some local resolvers fail the SRV lookups that mongodb+srv:// needs.
    dns.setServers(['8.8.8.8', '1.1.1.1']);
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai_resume_tracker');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Database Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
