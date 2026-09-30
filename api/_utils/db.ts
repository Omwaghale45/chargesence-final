import mongoose from 'mongoose';
import dns from 'dns';

// Fix for Node.js SRV resolution issue on certain Windows & ISP DNS servers
try {
  dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
} catch (e) {
  // Ignore in restricted environments
}

const DEFAULT_URI = 'mongodb+srv://palashiidh_db_user:zy8bRVzx8OsE139L@cluster97.frdbabw.mongodb.net/chargesense?retryWrites=true&w=majority&appName=Cluster97';
const MONGODB_URI = process.env.MONGODB_URI || DEFAULT_URI;

let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

async function connectToDatabase() {
  if (cached.conn && cached.conn.connection?.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongooseInstance) => {
      console.log('MongoDB Atlas Connected Successfully.');
      return mongooseInstance;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    console.error('MongoDB Atlas Connection Error:', e);
    throw e;
  }

  return cached.conn;
}

export default connectToDatabase;
