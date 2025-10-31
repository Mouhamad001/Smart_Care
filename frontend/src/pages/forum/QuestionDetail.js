import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaThumbsUp, FaUser } from 'react-icons/fa';
import toast from 'react-hot-toast';
import api from '../../utils/api';

const QuestionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [question, setQuestion] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [answerText, setAnswerText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchQuestionDetail = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get(`/forum/questions/${id}`);
      const questionData = response.data?.data || response.data;
      setQuestion(questionData);
      setAnswers(
        Array.isArray(questionData?.answers) ? questionData.answers : []
      );
    } catch (error) {
      console.error('Failed to fetch question:', error);
      toast.error('Failed to load question');
      setQuestion(null);
      setAnswers([]);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchQuestionDetail();
  }, [fetchQuestionDetail]);

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();

    if (!answerText.trim()) {
      toast.error('Please enter an answer');
      return;
    }

    try {
      setSubmitting(true);
      await api.post(`/forum/questions/${id}/answers`, {
        content: answerText,
      });
      toast.success('Answer posted successfully!');
      setAnswerText('');
      fetchQuestionDetail();
    } catch (error) {
      toast.error('Failed to post answer');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  if (!question) {
    return <div className="text-center py-12">Question not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
      >
        <FaArrowLeft /> Back to Forum
      </button>

      {/* Question */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          {question.title}
        </h1>

        <div className="flex items-center gap-4 text-sm text-gray-600 mb-6">
          <div className="flex items-center gap-2">
            <FaUser className="text-gray-400" />
            <span>{question.authorName || 'Anonymous'}</span>
          </div>
          <span>•</span>
          <span>{new Date(question.createdAt).toLocaleDateString()}</span>
          <span>•</span>
          <span>{question.views || 0} views</span>
        </div>

        <div className="prose prose-sm max-w-none mb-6">
          <p className="text-gray-700 leading-relaxed">{question.content}</p>
        </div>

        {/* Tags */}
        <div className="flex gap-2 flex-wrap">
          {question.tags?.map((tag, idx) => (
            <span
              key={idx}
              className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Answers */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">
          Answers ({answers.length})
        </h2>

        {answers.length === 0 ? (
          <div className="bg-gray-50 rounded-lg p-6 text-center">
            <p className="text-gray-600">
              No answers yet. Be the first to answer!
            </p>
          </div>
        ) : (
          answers.map((answer) => (
            <div key={answer._id} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <FaUser className="text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">
                    {answer.authorName || 'Anonymous'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(answer.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <p className="text-gray-700 leading-relaxed mb-4">
                {answer.content}
              </p>

              <div className="flex gap-4 text-sm">
                <button className="flex items-center gap-2 text-gray-500 hover:text-blue-600">
                  <FaThumbsUp /> Helpful
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Answer Form */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Your Answer
        </h3>
        <form onSubmit={handleSubmitAnswer} className="space-y-4">
          <textarea
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            placeholder="Share your knowledge and help others..."
            rows="6"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />

          <button
            type="submit"
            disabled={submitting}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? 'Posting...' : 'Post Answer'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default QuestionDetail;
