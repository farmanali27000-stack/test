import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    design: { type: mongoose.Schema.Types.ObjectId, ref: 'Design', required: true },
    hennaType: {
      type: String,
      enum: ['natural', 'black', 'jagua', 'glitter'],
      required: true,
    },
    appointmentDate: { type: Date, required: true },
    timeSlot: { type: String, required: true },
    occasionDetails: { type: String, trim: true },
    specialNotes: { type: String, trim: true },
    estimatedPrice: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

// Stops double booking: no two active bookings may share the same date and time.
// Cancelled bookings are left out of the index, so cancelling frees the slot.
bookingSchema.index(
  { appointmentDate: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['pending', 'confirmed', 'completed'] } },
  }
);

export default mongoose.model('Booking', bookingSchema);
