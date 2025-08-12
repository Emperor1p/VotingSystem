import React, { useState } from 'react';
import { X, Award, FileText } from 'lucide-react';
import { useForm } from 'react-hook-form';

const CreatePostModal = ({ election, onClose, onSubmit }) => {
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm();

  const handleFormSubmit = async (data) => {
    setIsLoading(true);
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Error creating post:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">Create New Post</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="mb-4 p-3 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Election:</strong> {election.title}
          </p>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Post Title
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Award className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                {...register('title', { 
                  required: 'Post title is required',
                  minLength: {
                    value: 3,
                    message: 'Title must be at least 3 characters'
                  }
                })}
                className={`input-field pl-10 ${errors.title ? 'border-red-500' : ''}`}
                placeholder="e.g., President, Secretary, Treasurer"
              />
            </div>
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              {...register('description', { 
                required: 'Description is required',
                minLength: {
                  value: 10,
                  message: 'Description must be at least 10 characters'
                }
              })}
              rows={3}
              className={`input-field ${errors.description ? 'border-red-500' : ''}`}
              placeholder="Describe the responsibilities and requirements for this position"
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Maximum Candidates
            </label>
            <input
              type="number"
              min="1"
              max="10"
              {...register('maxCandidates', { 
                required: 'Maximum candidates is required',
                min: {
                  value: 1,
                  message: 'Must allow at least 1 candidate'
                },
                max: {
                  value: 10,
                  message: 'Cannot exceed 10 candidates'
                }
              })}
              className={`input-field ${errors.maxCandidates ? 'border-red-500' : ''}`}
              placeholder="Enter maximum number of candidates"
            />
            {errors.maxCandidates && (
              <p className="mt-1 text-sm text-red-600">{errors.maxCandidates.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Priority Order
            </label>
            <input
              type="number"
              min="1"
              {...register('priorityOrder', { 
                required: 'Priority order is required',
                min: {
                  value: 1,
                  message: 'Priority must be at least 1'
                }
              })}
              className={`input-field ${errors.priorityOrder ? 'border-red-500' : ''}`}
              placeholder="Display order (1 = highest priority)"
            />
            {errors.priorityOrder && (
              <p className="mt-1 text-sm text-red-600">{errors.priorityOrder.message}</p>
            )}
          </div>

          <div className="flex items-center">
            <input
              id="is-active"
              type="checkbox"
              {...register('isActive')}
              defaultChecked
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="is-active" className="ml-2 block text-sm text-gray-900">
              Active post (can accept candidates)
            </label>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 btn-primary disabled:opacity-50"
            >
              {isLoading ? 'Creating...' : 'Create Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePostModal;

