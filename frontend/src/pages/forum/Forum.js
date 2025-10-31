import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaPlus, FaSearch } from 'react-icons/fa';
import api from '../../utils/api';

const Forum = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('recent');

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const response = await api.get('/forum/questions');
      // Handle different API response structures
      const data = response.data?.data || response.data || [];
      setQuestions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch questions:', error);
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredQuestions = Array.isArray(questions)
    ? questions.filter(
        (q) =>
          q.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          q.content?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  const sortedQuestions = Array.isArray(filteredQuestions)
    ? [...filteredQuestions].sort((a, b) => {
        if (sortBy === 'recent') {
          return new Date(b.createdAt) - new Date(a.createdAt);
        } else if (sortBy === 'popular') {
          return (b.answers?.length || 0) - (a.answers?.length || 0);
        } else if (sortBy === 'trending') {
          return (b.views || 0) - (a.views || 0);
        }
        return 0;
      })
    : [];

  if (loading) {
    return <div className="text-center py-12">Loading forum...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Medical Forum</h1>
        <Link
          to="/forum/create"
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <FaPlus /> Ask a Question
        </Link>
      </div>

      {/* Search and Sort */}
      <div className="bg-white rounded-lg shadow p-4 space-y-4">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search questions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="recent">Most Recent</option>
            <option value="popular">Most Popular</option>
            <option value="trending">Trending</option>
          </select>
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {sortedQuestions.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <p className="text-gray-600 text-lg">No questions found</p>
          </div>
        ) : (
          sortedQuestions.map((question) => (
            <Link
              key={question._id}
              to={`/forum/question/${question._id}`}
              className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow block"
            >
              <div className="flex gap-4">
                {/* Stats */}
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {question.answers?.length || 0}
                  </div>
                  <div className="text-xs text-gray-500">Answers</div>
                  <div className="mt-2 text-sm text-gray-500">
                    {question.views || 0} views
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600">
                    {question.title}
                  </h3>
                  <p className="text-gray-600 text-sm mt-2 line-clamp-2">
                    {question.content}
                  </p>

                  {/* Tags */}
                  <div className="flex gap-2 mt-3">
                    {question.tags?.slice(0, 3).map((tag, idx) => (
                      <span
                        key={idx}
                        className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between mt-4 text-xs text-gray-500">
                    <span>by {question.authorName || 'Anonymous'}</span>
                    <span>
                      {new Date(question.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

export default Forum;
