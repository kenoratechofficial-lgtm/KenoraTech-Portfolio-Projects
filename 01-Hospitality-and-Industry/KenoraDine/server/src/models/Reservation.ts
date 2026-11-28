import mongoose, { Schema } from 'mongoose';
const reservationSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, lowercase: true, trim: true },
  date: { type: Date, required: true, index: true },
  guests: { type: Number, required: true, min: 1, max: 8 },
  notes: { type: String, maxlength: 500, default: '' },
  status: { type: String, enum: ['requested', 'confirmed', 'cancelled'], default: 'requested', index: true },
}, { collection: 'reservations', timestamps: true });
export default mongoose.model('Reservation', reservationSchema);

