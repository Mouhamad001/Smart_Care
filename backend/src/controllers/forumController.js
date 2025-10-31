const Question = require('../models/Question');
const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorHandler');
const {
  ValidationError,
  NotFoundError,
  AuthorizationError,
} = require('../utils/errors');
const { logger } = require('../utils/logger');

// Validation rules
const createQuestionValidation = [
  require('express-validator')
    .body('title')
    .trim()
    .isLength({ min: 10, max: 200 })
    .withMessage('Title must be 10-200 characters'),
  require('express-validator')
    .body('content')
    .trim()
    .isLength({ min: 20, max: 10000 })
    .withMessage('Content must be 20-10000 characters'),
  require('express-validator')
    .body('category')
    .optional()
    .isIn(['general', 'symptoms', 'medications', 'lifestyle'])
    .withMessage('Invalid category'),
  require('express-validator')
    .body('tags')
    .optional()
    .isArray({ max: 5 })
    .withMessage('Tags must be an array with max 5 items'),
];

const addAnswerValidation = [
  require('express-validator')
    .body('content')
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Content must be 10-5000 characters'),
];

// @desc    Create question
// @route   POST /api/forum/questions
// @access  Private
const createQuestion = asyncHandler(async (req, res) => {
  const { title, content, category = 'general', tags } = req.body;

  // Sanitize HTML content (basic sanitization)
  const sanitizedContent = content.replace(
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    ''
  );

  const question = await Question.create({
    author: req.user._id,
    title: title.trim(),
    content: sanitizedContent,
    category,
    tags: Array.isArray(tags)
      ? tags.map((tag) => String(tag).toLowerCase().trim())
      : [],
  });

  await question.populate('author', 'firstName lastName role');

  logger.info(`Question created: ${question._id} by ${req.user.email}`);

  res.status(201).json({
    success: true,
    data: {
      question,
    },
  });
});

// @desc    Get questions
// @route   GET /api/forum/questions
// @access  Public
const getQuestions = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    category,
    tags,
    status,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    search,
  } = req.query;

  // Build query
  let query = {};

  if (category) {
    query.category = category;
  }

  if (tags) {
    const tagArray = Array.isArray(tags) ? tags : [tags];
    query.tags = { $in: tagArray };
  }

  if (status) {
    query.status = status;
  }

  // Search functionality
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { content: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } },
    ];
  }

  // Build sort
  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  // Special sort options
  if (sortBy === 'popular') {
    sort.upvotes = -1;
    sort.createdAt = -1;
  } else if (sortBy === 'unanswered') {
    query.answers = { $size: 0 };
    sort.createdAt = -1;
  }

  // Execute query
  const questions = await Question.find(query)
    .populate('author', 'firstName lastName role')
    .sort(sort)
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Question.countDocuments(query);

  res.json({
    success: true,
    data: {
      questions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

// @desc    Get single question
// @route   GET /api/forum/questions/:id
// @access  Public
const getQuestionById = asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.id)
    .populate('author', 'firstName lastName role')
    .populate('answers.author', 'firstName lastName role')
    .populate('upvotes', 'firstName lastName');

  if (!question) {
    throw new NotFoundError('Question not found');
  }

  // Increment views (but not for the author)
  if (req.user && req.user._id.toString() !== question.author._id.toString()) {
    question.views += 1;
    await question.save();
  }

  res.json({
    success: true,
    data: {
      question,
    },
  });
});

// @desc    Add answer to question
// @route   POST /api/forum/questions/:id/answers
// @access  Private (Doctor or verified patient)
const addAnswer = asyncHandler(async (req, res) => {
  const { content } = req.body;
  const questionId = req.params.id;

  const question = await Question.findById(questionId);
  if (!question) {
    throw new NotFoundError('Question not found');
  }

  // Check if user is doctor or verified patient
  if (
    req.user.role !== 'doctor' &&
    (!req.user.isEmailVerified || req.user.role !== 'patient')
  ) {
    throw new AuthorizationError(
      'Only doctors and verified patients can answer questions'
    );
  }

  // Sanitize content
  const sanitizedContent = content.replace(
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    ''
  );

  await question.addAnswer(req.user._id, sanitizedContent);

  // Populate the new answer
  await question.populate('answers.author', 'firstName lastName role');

  logger.info(`Answer added to question ${questionId} by ${req.user.email}`);

  res.status(201).json({
    success: true,
    data: {
      question,
    },
  });
});

// @desc    Upvote question
// @route   POST /api/forum/questions/:id/upvote
// @access  Private
const upvoteQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.id);
  if (!question) {
    throw new NotFoundError('Question not found');
  }

  await question.upvoteQuestion(req.user._id);

  res.json({
    success: true,
    data: {
      upvotes: question.upvotes.length,
    },
  });
});

// @desc    Upvote answer
// @route   POST /api/forum/questions/:questionId/answers/:answerId/upvote
// @access  Private
const upvoteAnswer = asyncHandler(async (req, res) => {
  const { questionId, answerId } = req.params;

  const question = await Question.findById(questionId);
  if (!question) {
    throw new NotFoundError('Question not found');
  }

  await question.upvoteAnswer(answerId, req.user._id);

  const answer = question.answers.id(answerId);

  res.json({
    success: true,
    data: {
      upvotes: answer.upvotes.length,
    },
  });
});

// @desc    Accept answer
// @route   POST /api/forum/questions/:questionId/answers/:answerId/accept
// @access  Private (Question author or doctor)
const acceptAnswer = asyncHandler(async (req, res) => {
  const { questionId, answerId } = req.params;

  const question = await Question.findById(questionId);
  if (!question) {
    throw new NotFoundError('Question not found');
  }

  // Check if user is the question author
  if (
    question.author.toString() !== req.user._id.toString() &&
    req.user.role !== 'doctor'
  ) {
    throw new AuthorizationError('Not authorized to accept answer');
  }

  await question.acceptAnswer(answerId, req.user._id);

  logger.info(`Answer ${answerId} accepted for question ${questionId}`);

  res.json({
    success: true,
    message: 'Answer accepted successfully',
  });
});

// @desc    Delete question
// @route   DELETE /api/forum/questions/:id
// @access  Private (Author or admin)
const deleteQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.id);
  if (!question) {
    throw new NotFoundError('Question not found');
  }

  // Check permissions
  if (
    question.author.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    throw new AuthorizationError('Not authorized to delete this question');
  }

  // Soft delete by changing status
  question.status = 'closed';
  await question.save();

  logger.info(`Question deleted: ${question._id} by ${req.user.email}`);

  res.json({
    success: true,
    message: 'Question deleted successfully',
  });
});

module.exports = {
  createQuestion,
  getQuestions,
  getQuestionById,
  addAnswer,
  upvoteQuestion,
  upvoteAnswer,
  acceptAnswer,
  deleteQuestion,
  createQuestionValidation,
  addAnswerValidation,
};
