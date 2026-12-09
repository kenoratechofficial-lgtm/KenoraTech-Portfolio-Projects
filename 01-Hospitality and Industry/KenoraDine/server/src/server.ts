import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';
const port = Number(process.env.PORT || 5000);
async function start() {
  if (process.env.MONGODB_URI) await mongoose.connect(process.env.MONGODB_URI);
  else if (process.env.NODE_ENV === 'production') throw new Error('MONGODB_URI is required in production');
  app.listen(port, () => console.log(`KenoraDine API listening on ${port}`));
}
start().catch(error => { console.error('API startup failed', error); process.exit(1); });
