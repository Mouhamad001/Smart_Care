const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Author is required']
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  content: {
    type: String,
    required: [true, 'Content is required'],
    maxlength: [10000, 'Content cannot exceed 10000 characters']
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['general', 'symptoms', 'medications', 'lifestyle'],
    default: 'general'
  },
  answers: [{
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: {
      type: String,
      required: true,
      maxlength: [5000, 'Answer cannot exceed 5000 characters']
    },
    upvotes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    isAccepted: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  views: {
    type: Number,
    default: 0
  },
  upvotes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  status: {
    type: String,
    enum: ['open', 'answered', 'closed'],
    default: 'open'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
questionSchema.index({ author: 1, createdAt: -1 });
questionSchema.index({ category: 1, createdAt: -1 });
questionSchema.index({ tags: 1 });
questionSchema.index({ status: 1, createdAt: -1 });
questionSchema.index({ createdAt: -1 });

// Virtual for answer count
questionSchema.virtual('answerCount').get(function() {
  return this.answers.length;
});

// Virtual for accepted answer
questionSchema.virtual('acceptedAnswer').get(function() {
  return this.answers.find(answer => answer.isAccepted);
});

// Instance method to add answer
questionSchema.methods.addAnswer = function(authorId, content) {
  this.answers.push({
    author: authorId,
    content: content.trim()
  });
  return this.save();
};

// Instance method to accept answer
questionSchema.methods.acceptAnswer = function(answerId, userId) {
  // Only author or doctor can accept answers
  const user = this.author.toString() === userId.toString();
  // TODO: Check if user is doctor

  if (!user) {
    throw new Error('Not authorized to accept answer');
  }

  // Remove previous accepted answer
  this.answers.forEach(answer => {
    answer.isAccepted = false;
  });

  // Set new accepted answer
  const answer = this.answers.id(answerId);
  if (answer) {
    answer.isAccepted = true;
    this.status = 'answered';
  }

  return this.save();
};

// Instance method to upvote question
questionSchema.methods.upvoteQuestion = function(userId) {
  const userIndex = this.upvotes.indexOf(userId);
  if (userIndex > -1) {
    // User already upvoted, remove upvote
    this.upvotes.splice(userIndex, 1);
  } else {
    // Add upvote
    this.upvotes.push(userId);
  }
  return this.save();
};

// Instance method to upvote answer
questionSchema.methods.upvoteAnswer = function(answerId, userId) {
  const answer = this.answers.id(answerId);
  if (!answer) {
    throw new Error('Answer not found');
  }

  const userIndex = answer.upvotes.indexOf(userId);
  if (userIndex > -1) {
    // User already upvoted, remove upvote
    answer.upvotes.splice(userIndex, 1);
  } else {
    // Add upvote
    answer.upvotes.push(userId);
  }

  return this.save();
};

// Static method to search questions
questionSchema.statics.search = function(query, filters = {}) {
  const searchQuery = {};

  if (query) {
    searchQuery.$or = [
      { title: { $regex: query, $options: 'i' } },
      { content: { $regex: query, $options: 'i' } },
      { tags: { $in: [new RegExp(query, 'i')] } }
    ];
  }

  if (filters.category) {
    searchQuery.category = filters.category;
  }

  if (filters.tags && filters.tags.length > 0) {
    searchQuery.tags = { $in: filters.tags };
  }

  if (filters.status) {
    searchQuery.status = filters.status;
  }

  return this.find(searchQuery);
};

module.exports = mongoose.model('Question', questionSchema);