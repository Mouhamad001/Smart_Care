import React, { useState } from 'react';
import {
  FiAlertCircle,
  FiCheckCircle,
  FiInfo,
  FiWarning,
  FiTrash2,
  FiEdit2,
  FiDownload,
} from 'react-icons/fi';

const ComponentShowcase = () => {
  const [activeTab, setActiveTab] = useState('buttons');

  const tabs = [
    { id: 'buttons', label: 'Buttons' },
    { id: 'forms', label: 'Forms' },
    { id: 'cards', label: 'Cards' },
    { id: 'badges', label: 'Badges' },
    { id: 'alerts', label: 'Alerts' },
    { id: 'tables', label: 'Tables' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Component Showcase
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Smart Care Tailwind CSS Component Library
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 border-b border-gray-200 dark:border-gray-700">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 font-medium transition-colors border-b-2 ${
                activeTab === tab.id
                  ? 'text-primary-600 border-primary-600'
                  : 'text-gray-600 dark:text-gray-400 border-transparent hover:text-gray-900 dark:hover:text-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-12">
          {/* Buttons */}
          {activeTab === 'buttons' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  Button Styles
                </h2>
                <div className="card grid grid-cols-2 md:grid-cols-3 gap-4">
                  <button className="btn-primary">Primary</button>
                  <button className="btn-secondary">Secondary</button>
                  <button className="btn-danger">Danger</button>
                  <button className="btn-success">Success</button>
                  <button className="btn-warning">Warning</button>
                  <button className="btn-info">Info</button>
                  <button className="btn-outline">Outline</button>
                  <button className="btn-ghost">Ghost</button>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  Button Sizes
                </h2>
                <div className="card flex flex-wrap gap-4 items-center">
                  <button className="btn-primary btn-sm">Small</button>
                  <button className="btn-primary">Medium</button>
                  <button className="btn-primary btn-lg">Large</button>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  Buttons with Icons
                </h2>
                <div className="card flex flex-wrap gap-4">
                  <button className="btn-primary inline-flex items-center gap-2">
                    <FiDownload /> Download
                  </button>
                  <button className="btn-danger inline-flex items-center gap-2">
                    <FiTrash2 /> Delete
                  </button>
                  <button className="btn-secondary inline-flex items-center gap-2">
                    <FiEdit2 /> Edit
                  </button>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  Full Width Button
                </h2>
                <div className="card">
                  <button className="btn-primary btn-block">
                    Full Width Button
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Forms */}
          {activeTab === 'forms' && (
            <div className="space-y-8">
              <div className="card">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                  Form Elements
                </h2>
                <div className="space-y-6">
                  <div className="form-group">
                    <label className="label-required">Full Name</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="Enter your full name"
                    />
                    <span className="form-hint">Required field</span>
                  </div>

                  <div className="form-group">
                    <label className="label">Email Address</label>
                    <input
                      type="email"
                      className="input"
                      placeholder="Enter your email"
                    />
                  </div>

                  <div className="form-group">
                    <label className="label">Department</label>
                    <select className="select">
                      <option>Select department</option>
                      <option>Cardiology</option>
                      <option>Neurology</option>
                      <option>Orthopedics</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="label">Message</label>
                    <textarea
                      className="textarea"
                      placeholder="Enter your message"
                    />
                  </div>

                  <div className="flex gap-4">
                    <input
                      type="checkbox"
                      id="checkbox1"
                      className="checkbox"
                    />
                    <label
                      htmlFor="checkbox1"
                      className="text-sm text-gray-700 dark:text-gray-300"
                    >
                      I agree to the terms and conditions
                    </label>
                  </div>

                  <div className="flex gap-4">
                    <input
                      type="radio"
                      id="radio1"
                      name="option"
                      className="radio"
                    />
                    <label
                      htmlFor="radio1"
                      className="text-sm text-gray-700 dark:text-gray-300"
                    >
                      Option 1
                    </label>
                  </div>
                </div>
              </div>

              <div className="card">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                  Input States
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="label">Normal</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="Normal input"
                    />
                  </div>
                  <div>
                    <label className="label">Success</label>
                    <input
                      type="text"
                      className="input input-success"
                      placeholder="Success input"
                      value="Validated"
                      readOnly
                    />
                    <span className="form-success">All good!</span>
                  </div>
                  <div>
                    <label className="label">Error</label>
                    <input
                      type="text"
                      className="input input-error"
                      placeholder="Error input"
                      value="Invalid"
                      readOnly
                    />
                    <span className="form-error">This field is required</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Cards */}
          {activeTab === 'cards' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="card">
                  <p className="text-gray-600 dark:text-gray-400">Basic Card</p>
                </div>

                <div className="card-hover">
                  <p className="text-gray-600 dark:text-gray-400">
                    Hoverable Card
                  </p>
                </div>

                <div className="card-bordered">
                  <p className="text-gray-600 dark:text-gray-400">
                    Bordered Card
                  </p>
                </div>

                <div className="card-hover card-bordered">
                  <p className="text-gray-600 dark:text-gray-400">
                    Hoverable & Bordered
                  </p>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">Card with Header</h3>
                  <p className="card-subtitle">This is a subtitle</p>
                </div>
                <div className="card-body">
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    This is the main content of the card. You can put any
                    content here.
                  </p>
                </div>
                <div className="card-footer">
                  <button className="btn-secondary">Cancel</button>
                  <button className="btn-primary">Save</button>
                </div>
              </div>
            </div>
          )}

          {/* Badges */}
          {activeTab === 'badges' && (
            <div className="space-y-8">
              <div className="card">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                  Status Badges
                </h2>
                <div className="flex flex-wrap gap-3">
                  <span className="status-pending">Pending</span>
                  <span className="status-confirmed">Confirmed</span>
                  <span className="status-completed">Completed</span>
                  <span className="status-cancelled">Cancelled</span>
                  <span className="status-in-progress">In Progress</span>
                </div>
              </div>

              <div className="card">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                  Color Badges
                </h2>
                <div className="flex flex-wrap gap-3">
                  <span className="badge-primary">Primary</span>
                  <span className="badge-secondary">Secondary</span>
                  <span className="badge-success">Success</span>
                  <span className="badge-danger">Danger</span>
                  <span className="badge-warning">Warning</span>
                  <span className="badge-info">Info</span>
                  <span className="badge-outline">Outline</span>
                </div>
              </div>
            </div>
          )}

          {/* Alerts */}
          {activeTab === 'alerts' && (
            <div className="space-y-6">
              <div className="alert-primary">
                <FiInfo className="w-5 h-5 flex-shrink-0" />
                <div>
                  <span className="alert-title">Information</span>
                  <p className="alert-description">
                    This is an informational alert message.
                  </p>
                </div>
              </div>

              <div className="alert-success">
                <FiCheckCircle className="w-5 h-5 flex-shrink-0" />
                <div>
                  <span className="alert-title">Success</span>
                  <p className="alert-description">
                    Your operation completed successfully!
                  </p>
                </div>
              </div>

              <div className="alert-warning">
                <FiWarning className="w-5 h-5 flex-shrink-0" />
                <div>
                  <span className="alert-title">Warning</span>
                  <p className="alert-description">
                    Please be careful with this action.
                  </p>
                </div>
              </div>

              <div className="alert-danger">
                <FiAlertCircle className="w-5 h-5 flex-shrink-0" />
                <div>
                  <span className="alert-title">Error</span>
                  <p className="alert-description">
                    An error occurred. Please try again.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tables */}
          {activeTab === 'tables' && (
            <div className="card overflow-x-auto">
              <table className="table">
                <thead className="table-header">
                  <tr>
                    <th className="table-header-cell">Doctor Name</th>
                    <th className="table-header-cell">Specialty</th>
                    <th className="table-header-cell">Status</th>
                    <th className="table-header-cell">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="table-body-row">
                    <td className="table-body-cell">Dr. Ahmed Hassan</td>
                    <td className="table-body-cell">Cardiology</td>
                    <td className="table-body-cell">
                      <span className="status-completed">Active</span>
                    </td>
                    <td className="table-body-cell">
                      <button className="btn-secondary btn-sm">View</button>
                    </td>
                  </tr>
                  <tr className="table-body-row">
                    <td className="table-body-cell">Dr. Sara Mohammed</td>
                    <td className="table-body-cell">Neurology</td>
                    <td className="table-body-cell">
                      <span className="status-pending">Pending</span>
                    </td>
                    <td className="table-body-cell">
                      <button className="btn-secondary btn-sm">View</button>
                    </td>
                  </tr>
                  <tr className="table-body-row">
                    <td className="table-body-cell">Dr. Fatima Ali</td>
                    <td className="table-body-cell">Orthopedics</td>
                    <td className="table-body-cell">
                      <span className="status-confirmed">Confirmed</span>
                    </td>
                    <td className="table-body-cell">
                      <button className="btn-secondary btn-sm">View</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-16 py-8 border-t border-gray-200 dark:border-gray-700">
          <p className="text-center text-gray-600 dark:text-gray-400">
            Smart Care Component Library • Built with Tailwind CSS 3.3+
          </p>
        </div>
      </div>
    </div>
  );
};

export default ComponentShowcase;
