import mongoose from 'mongoose';

interface ConnectionStatus {
  isConnected: boolean;
  state: string;
  host?: string;
  name?: string;
}

const connectionStates: Record<number, string> = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export const connectDB = async (): Promise<void> => {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/civicfix_ai';

  try {
    // Set Mongoose configurations
    mongoose.set('strictQuery', false);

    console.log(`[CivicFix AI Database] Attempting connection to MongoDB...`);

    // Connect to MongoDB with timeout options
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000,
    });

    console.log(`[CivicFix AI Database] MongoDB Connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
  } catch (error: any) {
    console.warn(`[CivicFix AI Database] MongoDB Connection Warning: ${error.message}`);
    console.log(`[CivicFix AI Database] Tip: Provide a valid MONGODB_URI (e.g., MongoDB Atlas URI or local MongoDB instance) in your environment.`);
    // We do not crash the process so development and preview can run smoothly
  }

  // Mongoose connection event listeners
  mongoose.connection.on('connected', () => {
    console.log('[CivicFix AI Database] Mongoose event: connected to DB');
  });

  mongoose.connection.on('error', (err) => {
    console.error('[CivicFix AI Database] Mongoose event error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[CivicFix AI Database] Mongoose event: disconnected from DB');
  });
};

export const getDBStatus = (): ConnectionStatus => {
  const readyState = mongoose.connection.readyState;
  return {
    isConnected: readyState === 1,
    state: connectionStates[readyState] || 'unknown',
    host: mongoose.connection.host || undefined,
    name: mongoose.connection.name || undefined,
  };
};

export const closeDB = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    console.log('[CivicFix AI Database] Connection closed.');
  }
};
