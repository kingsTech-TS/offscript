import "server-only";
import { MongoClient } from "mongodb";

function createClient() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is missing. Add your MongoDB Atlas connection string to .env.local.");
  }
  return new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
}

// Created on first use so builds don't need a database, and kept on globalThis
// so hot reloads don't open a new connection pool each time.
const store = globalThis as typeof globalThis & { mongo?: MongoClient };

export const getClient = () => (store.mongo ??= createClient());

export const getDb = () => getClient().db(process.env.MONGODB_DB || "offscript");
