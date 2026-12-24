import mongoose from 'mongoose';

const globalForMongoose = globalThis;

if (!globalForMongoose.__electroMartMongoose) {
  globalForMongoose.__electroMartMongoose = {
    conn: null,
    promise: null,
  };
}

const cached = globalForMongoose.__electroMartMongoose;

export function isDbConfigured() {
  return Boolean(process.env.MONGO_URI && process.env.MONGO_URI.trim().length > 0);
}

const connectToDb = async () => {
  if (!isDbConfigured()) {
    return null;
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(process.env.MONGO_URI, {
        bufferCommands: false,
        maxPoolSize: 10,
        minPoolSize: 1,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 20000,
      })
      .then((mongooseInstance) => mongooseInstance)
      .catch((error) => {
        cached.promise = null;
        throw error;
      });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    return null;
  }
};

export default connectToDb;
