// apps/api/src/server.js
const http = require('http');
const mongoose = require('mongoose');
const app = require('./app');
const { ProductModel } = require('./models/product.model');

const port = Number(process.env.PORT || 4000);
const mongoUri =
  process.env.MONGO_URI || 'mongodb://localhost:27017/mushroom';
const isProd = process.env.NODE_ENV === 'production';
const dbName = process.env.MONGO_DBNAME || 'mushroomshop';

// Khuyến nghị: giữ strictQuery để query “lạ” không bị bỏ qua
mongoose.set('strictQuery', true);

// Bật log query khi dev
if (!isProd) {
  mongoose.set('debug', Boolean(process.env.MONGO_DEBUG) || false);
}

let server = null;

// Bảo hiểm runtime
process.on('unhandledRejection', (reason) => {
  console.error('UnhandledRejection:', reason);
});
process.on('uncaughtException', (err) => {
  console.error('UncaughtException:', err);
  // tuỳ bạn có exit hay không
});

async function connectMongo() {
  await mongoose.connect(mongoUri, {
    dbName: process.env.MONGO_DB || 'mushroom',
    serverSelectionTimeoutMS: 10_000,
    socketTimeoutMS: 45_000,
    maxPoolSize: 10,
  });
  console.log(
    '✅ Connected to MongoDB:',
    mongoUri,
    'db =',
    mongoose.connection.db?.databaseName
  );

  const shouldSync =
    process.env.SYNC_INDEXES !== '0' &&
    (!isProd || process.env.SYNC_INDEXES === '1');

  if (shouldSync) {
    console.log('🛠  Syncing product indexes…');
    try {
      await ProductModel.syncIndexes();
      console.log('✅ Product indexes are in sync');
    } catch (err) {
      console.error('❌ syncIndexes failed:', err);
    }
  }

  mongoose.connection.on('error', (e) => {
    console.error('⚠️  Mongo connection error:', e);
  });
  mongoose.connection.on('disconnected', () => {
    console.warn('⚠️  Mongo disconnected');
  });
}

async function start() {
  await connectMongo();

  server = http.createServer(app);

  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;

  server.listen(port, () => {
    console.log(
      `🚀 API listening on :${port} (NODE_ENV=${
        process.env.NODE_ENV || 'dev'
      })`
    );
  });

  const shutdown = async (signal) => {
    try {
      console.log(`\n🧹 Received ${signal}, closing gracefully…`);
      if (server) {
        await new Promise((resolve) =>
          server.close(() => resolve())
        );
        console.log('🛑 HTTP server closed');
      }
      await mongoose.connection.close();
      console.log('🔒 Mongo connection closed');
      process.exit(0);
    } catch (err) {
      console.error('❌ Error during shutdown:', err);
      process.exit(1);
    }
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((e) => {
  console.error('❌ Server start error:', e);
  process.exit(1);
});
