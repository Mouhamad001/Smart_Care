const express = require('express');
const {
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
} = require('../controllers/forumController');
const { authenticate, requirePatientOrDoctor } = require('../middleware/auth');
const { validationMiddleware } = require('../middleware/errorHandler');

const router = express.Router();

// Public routes
router.get('/', getQuestions);
router.get('/:id', getQuestionById);

// Protected routes
router.use(authenticate);

router.post(
  '/',
  createQuestionValidation,
  validationMiddleware,
  createQuestion
);
router.post(
  '/:id/answers',
  requirePatientOrDoctor,
  addAnswerValidation,
  validationMiddleware,
  addAnswer
);
router.post('/:id/upvote', upvoteQuestion);
router.post('/:questionId/answers/:answerId/upvote', upvoteAnswer);
router.post('/:questionId/answers/:answerId/accept', acceptAnswer);
router.delete('/:id', deleteQuestion);

module.exports = router;
