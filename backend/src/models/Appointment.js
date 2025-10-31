const mongoose = require('mongoose');
const { AppError } = require('../utils/errors');

const appointmentSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Patient is required']
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Doctor is required']
  },
  appointmentDate: {
    type: Date,
    required: [true, 'Appointment date is required'],
    validate: {
      validator: function(value) {
        return value > new Date();
      },
      message: 'Appointment date must be in the future'
    }
  },
  timeSlot: {
    type: String,
    required: [true, 'Time slot is required'],
    enum: [
      '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
      '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'
    ]
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
  },
  reasonForVisit: {
    type: String,
    required: [true, 'Reason for visit is required'],
    maxlength: [500, 'Reason for visit cannot exceed 500 characters']
  },
  symptoms: {
    type: String,
    maxlength: [1000, 'Symptoms description cannot exceed 1000 characters']
  },
  notes: {
    type: String,
    maxlength: [2000, 'Notes cannot exceed 2000 characters']
  },
  diagnosis: {
    type: String,
    maxlength: [2000, 'Diagnosis cannot exceed 2000 characters']
  },
  prescription: [{
    medication: {
      type: String,
      required: true
    },
    dosage: {
      type: String,
      required: true
    },
    frequency: {
      type: String,
      required: true
    },
    duration: {
      type: String,
      required: true
    },
    instructions: String
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
appointmentSchema.index({ doctor: 1, appointmentDate: 1 }); // For conflict checking
appointmentSchema.index({ patient: 1, appointmentDate: -1 }); // For patient history
appointmentSchema.index({ status: 1, appointmentDate: 1 }); // For filtering
appointmentSchema.index({ createdAt: -1 }); // For recent appointments

// Virtual for formatted date
appointmentSchema.virtual('formattedDate').get(function() {
  return this.appointmentDate.toISOString().split('T')[0];
});

// Virtual for full time slot
appointmentSchema.virtual('fullTimeSlot').get(function() {
  const [hours, minutes] = this.timeSlot.split(':');
  const hour12 = hours > 12 ? hours - 12 : hours;
  const ampm = hours >= 12 ? 'PM' : 'AM';
  return `${hour12}:${minutes} ${ampm}`;
});

// Pre-save hook to prevent double booking
appointmentSchema.pre('save', async function(next) {
  if (this.isNew || this.isModified('appointmentDate') || this.isModified('timeSlot') || this.isModified('doctor')) {
    const existingAppointment = await mongoose.model('Appointment').findOne({
      doctor: this.doctor,
      appointmentDate: this.appointmentDate,
      timeSlot: this.timeSlot,
      status: { $in: ['pending', 'confirmed'] },
      _id: { $ne: this._id } // Exclude current appointment if updating
    });

    if (existingAppointment) {
      throw new AppError('This time slot is already booked', 409);
    }
  }
  next();
});

// Instance method to check if appointment can be cancelled
appointmentSchema.methods.canBeCancelled = function() {
  const now = new Date();
  const appointmentTime = new Date(this.appointmentDate);
  const hoursDiff = (appointmentTime - now) / (1000 * 60 * 60);
  return hoursDiff >= 24; // Can cancel if more than 24 hours away
};

// Static method to get available slots for a doctor on a specific date
appointmentSchema.statics.getAvailableSlots = async function(doctorId, date) {
  const allSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'
  ];

  const bookedAppointments = await this.find({
    doctor: doctorId,
    appointmentDate: date,
    status: { $in: ['pending', 'confirmed'] }
  }).select('timeSlot');

  const bookedSlots = bookedAppointments.map(apt => apt.timeSlot);

  return allSlots.filter(slot => !bookedSlots.includes(slot));
};

// Static method to get upcoming appointments for a user
appointmentSchema.statics.getUpcomingAppointments = function(userId, userRole, limit = 5) {
  const query = {
    status: { $in: ['pending', 'confirmed'] },
    appointmentDate: { $gt: new Date() }
  };

  if (userRole === 'patient') {
    query.patient = userId;
  } else if (userRole === 'doctor') {
    query.doctor = userId;
  }

  return this.find(query)
    .populate('patient', 'firstName lastName email phone')
    .populate('doctor', 'firstName lastName email phone specialization')
    .sort({ appointmentDate: 1 })
    .limit(limit);
};

module.exports = mongoose.model('Appointment', appointmentSchema);