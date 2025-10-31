const mongoose = require('mongoose');
const User = require('./User');

const patientSchema = new mongoose.Schema({
  medicalHistory: [{
    condition: {
      type: String,
      required: true,
      trim: true
    },
    diagnosedDate: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: ['active', 'resolved', 'chronic'],
      default: 'active'
    },
    notes: String
  }],
  allergies: [{
    allergen: {
      type: String,
      required: true,
      trim: true
    },
    severity: {
      type: String,
      enum: ['mild', 'moderate', 'severe'],
      default: 'mild'
    },
    reaction: String
  }],
  currentMedications: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    dosage: {
      type: String,
      required: true
    },
    frequency: {
      type: String,
      required: true
    },
    prescribedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    startDate: {
      type: Date,
      default: Date.now
    },
    endDate: Date
  }],
  emergencyContact: {
    name: {
      type: String,
      trim: true,
      maxlength: [100, 'Emergency contact name cannot exceed 100 characters']
    },
    phone: {
      type: String,
      trim: true,
      match: [/^\+?[\d\s\-\(\)]+$/, 'Please enter a valid phone number']
    },
    relation: {
      type: String,
      trim: true,
      maxlength: [50, 'Relation cannot exceed 50 characters']
    }
  },
  bloodType: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    trim: true
  },
  insuranceInfo: {
    provider: String,
    policyNumber: String,
    groupNumber: String,
    expiryDate: Date
  },
  profileVisibility: {
    type: String,
    enum: ['public', 'doctors_only', 'private'],
    default: 'doctors_only'
  }
});

// Indexes
patientSchema.index({ 'medicalHistory.condition': 1 });
patientSchema.index({ 'allergies.allergen': 1 });

// Virtual for active medications
patientSchema.virtual('activeMedications').get(function() {
  const now = new Date();
  return this.currentMedications.filter(med =>
    !med.endDate || med.endDate > now
  );
});

// Instance method to get active medications
patientSchema.methods.getActiveMedications = function() {
  return this.activeMedications;
};

// Instance method to add medical history
patientSchema.methods.addMedicalHistory = function(condition, diagnosedDate, status = 'active', notes = '') {
  this.medicalHistory.push({
    condition,
    diagnosedDate,
    status,
    notes
  });
  return this.save();
};

// Instance method to add allergy
patientSchema.methods.addAllergy = function(allergen, severity = 'mild', reaction = '') {
  this.allergies.push({
    allergen,
    severity,
    reaction
  });
  return this.save();
};

// Instance method to add medication
patientSchema.methods.addMedication = function(medicationData) {
  this.currentMedications.push({
    ...medicationData,
    startDate: medicationData.startDate || new Date()
  });
  return this.save();
};

// Instance method to check profile visibility
patientSchema.methods.canViewProfile = function(viewerRole, viewerId) {
  if (this.profileVisibility === 'public') return true;
  if (this.profileVisibility === 'private') return false;
  if (this.profileVisibility === 'doctors_only') {
    return viewerRole === 'doctor' || viewerId.toString() === this._id.toString();
  }
  return false;
};

module.exports = User.discriminator('Patient', patientSchema);