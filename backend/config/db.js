/**
 * db.js
 * 
 * Configuration file for establishing a connection to the MongoDB database using Mongoose.
 */

import mongoose from "mongoose";

/**
 * Asynchronously connects to MongoDB using the URI specified in the .env file.
 * Exits the Node process if the connection fails to prevent the server from running
 * in a broken state without a database.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
