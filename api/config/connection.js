require('dotenv').config();
const { MongoClient } = require("mongodb");

const dbURI = process.env.MONGO_URI || "mongodb://localhost:27017";
const client = new MongoClient(dbURI);

async function connectToDatabase() {
  try {
    await client.connect();
    console.log("Connected to MongoDB");
  } catch (err) {
    console.error("Error connecting to MongoDB:", err);
  }
}

connectToDatabase();

const dbName = process.env.DB_NAME || "CareCall";
let db = client.db(dbName);

module.exports = db;
