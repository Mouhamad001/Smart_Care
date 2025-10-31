const mongoose = require('mongoose');

const doctorScheduleSchema = new mongoose.Schema(
  {
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    dayOfWeek: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      required: true,
    },
    startTime: {
      type: String,
      required: true,
      match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, // HH:mm format
    },
    endTime: {
      type: String,
      required: true,
      match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, // HH:mm format
    },
    maxSlots: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
      default: 1,
      description: 'Maximum number of appointments available during this time period',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for unique schedule per doctor per day
doctorScheduleSchema.index({ doctor: 1, dayOfWeek: 1 }, { unique: true });

// Validate that endTime is after startTime
doctorScheduleSchema.pre('save', function (next) {
  if (this.startTime >= this.endTime) {
    throw new Error('End time must be after start time');
  }
  next();
});

// Static method to get doctor's schedule
doctorScheduleSchema.statics.getDoctorSchedule = async function (doctorId) {
  return this.find({ doctor: doctorId, isActive: true }).sort({
    dayOfWeek: 1,
  });
};

// Static method to check if doctor is available on specific day and time
doctorScheduleSchema.statics.isAvailable = async function (doctorId, dayOfWeek, time) {
  const schedule = await this.findOne({
    doctor: doctorId,
    dayOfWeek,
    isActive: true,
  });

  if (!schedule) return false;

  return time >= schedule.startTime && time < schedule.endTime;
};

module.exports = mongoose.model('DoctorSchedule', doctorScheduleSchema);
