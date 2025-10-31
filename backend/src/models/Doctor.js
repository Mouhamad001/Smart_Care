const mongoose = require('mongoose');
const User = require('./User');

const doctorSchema = new mongoose.Schema({
  specialization: {
    type: String,
    required: [true, 'Specialization is required'],
    trim: true,
    maxlength: [100, 'Specialization cannot exceed 100 characters']
  },
  medicalLicenseNumber: {
    type: String,
    required: [true, 'Medical license number is required'],
    unique: true,
    trim: true
  },
  yearsOfExperience: {
    type: Number,
    required: [true, 'Years of experience is required'],
    min: [0, 'Years of experience cannot be negative'],
    max: [50, 'Years of experience cannot exceed 50']
  },
  qualifications: [{
    degree: {
      type: String,
      required: true,
      trim: true
    },
    institution: {
      type: String,
      required: true,
      trim: true
    },
    year: {
      type: Number,
      required: true,
      min: 1950,
      max: new Date().getFullYear()
    }
  }],
  consultationFee: {
    type: Number,
    required: [true, 'Consultation fee is required'],
    min: [0, 'Consultation fee cannot be negative']
  },
  bio: {
    type: String,
    maxlength: [1000, 'Bio cannot exceed 1000 characters']
  },
  availableHours: [{
    day: {
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
      required: true
    },
    startTime: {
      type: String,
      required: true,
      match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
    },
    endTime: {
      type: String,
      required: true,
      match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
    }
  }],
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviewCount: {
    type: Number,
    default: 0,
    min: 0
  },
  languages: [{
    type: String,
    trim: true,
    maxlength: [50, 'Language name cannot exceed 50 characters']
  }],
  isVerified: {
    type: Boolean,
    default: false
  }
});

// Indexes
doctorSchema.index({ specialization: 1 });
doctorSchema.index({ rating: -1 });
doctorSchema.index({ consultationFee: 1 });

// Virtual for average rating (though we store it directly for performance)
doctorSchema.virtual('averageRating').get(function() {
  return this.reviewCount > 0 ? this.rating : 0;
});

// Instance method to update rating
doctorSchema.methods.updateRating = function(newRating) {
  const totalRating = this.rating * this.reviewCount;
  this.reviewCount += 1;
  this.rating = (totalRating + newRating) / this.reviewCount;
  return this.save();
};

// Instance method to check availability on a specific day and time
doctorSchema.methods.isAvailable = function(day, time) {
  const daySchedule = this.availableHours.find(slot =>
    slot.day.toLowerCase() === day.toLowerCase()
  );

  if (!daySchedule) return false;

  return time >= daySchedule.startTime && time <= daySchedule.endTime;
};

// Static method to search doctors
doctorSchema.statics.searchDoctors = function(filters = {}) {
  const query = { role: 'doctor' };

  if (filters.specialization) {
    query.specialization = { $regex: filters.specialization, $options: 'i' };
  }

  if (filters.minRating) {
    query.rating = { $gte: filters.minRating };
  }

  if (filters.maxFee) {
    query.consultationFee = { $lte: filters.maxFee };
  }

  if (filters.languages && filters.languages.length > 0) {
    query.languages = { $in: filters.languages };
  }

  if (filters.availableDay) {
    query.availableHours = {
      $elemMatch: {
        day: filters.availableDay.toLowerCase()
      }
    };
  }

  return this.find(query);
};

// Static method to get top rated doctors
doctorSchema.statics.getTopRated = function(limit = 10) {
  return this.find({ role: 'doctor' })
    .sort({ rating: -1, reviewCount: -1 })
    .limit(limit);
};

module.exports = User.discriminator('Doctor', doctorSchema);