// Gives an existing account access to /admin, or takes it away with --remove.
// Usage: bun run make-admin you@example.com [--remove]
import { MongoClient } from "mongodb";

const [email, flag] = process.argv.slice(2);
const uri = process.env.MONGODB_URI;
if (!email || !uri) {
  console.error(uri ? "Usage: bun run make-admin you@example.com [--remove]" : "MONGODB_URI is missing from .env.local.");
  process.exit(1);
}

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
try {
  const role = flag === "--remove" ? "customer" : "admin";
  const { matchedCount } = await client
    .db(process.env.MONGODB_DB || "offscript")
    .collection("user")
    .updateOne({ email: email.toLowerCase() }, { $set: { role } });
  console.log(matchedCount ? `${email} is now: ${role}` : `No account uses ${email}. Sign up on the site first.`);
  if (!matchedCount) process.exitCode = 1;
} finally {
  await client.close();
}
