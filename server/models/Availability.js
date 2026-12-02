import mongoose from 'mongoose';

const availabilitySchema = new mongoose.Schema(
  {
    workingDays: { type: [Number], default: [0, 1, 2, 3, 4, 6] },
    timeSlots: { type: [String], default: ['10:00', '12:00', '14:00', '16:00'] },
    blockedDates: [{ type: Date }],
  },
  { timestamps: true }
);

export default mongoose.model('Availability', availabilitySchema);
