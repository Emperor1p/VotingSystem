import React, { useState } from 'react';
import { X, User, Image, Award, FileText } from 'lucide-react';
import { useForm } from 'react-hook-form';

const CreateCandidateModal = ({ post, onClose, onSubmit }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFormSubmit = async (data) => {
    setIsLoading(true);
    try {
      // Get the image file from the form
      const imageFile = data.image[0];
      const formData = {
        ...data,
        image: imageFile
      };
      
      await onSubmit(formData);
    } catch (error) {
      console.error('Error creating candidate:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">Add New Candidate</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="mb-4 p-3 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Post:</strong> {post.title}
          </p>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Candidate Name
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                {...register('name', { 
                  required: 'Candidate name is required',
                  minLength: {
                    value: 2,
                    message: 'Name must be at least 2 characters'
                  }
                })}
                className={`input-field pl-10 ${errors.name ? 'border-red-500' : ''}`}
                placeholder="Enter candidate's full name"
              />
            </div>
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Party/Affiliation
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Award className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                {...register('party', { 
                  required: 'Party/affiliation is required',
                  minLength: {
                    value: 2,
                    message: 'Party must be at least 2 characters'
                  }
                })}
                className={`input-field pl-10 ${errors.party ? 'border-red-500' : ''}`}
                placeholder="e.g., Independent, Student Party, etc."
              />
            </div>
            {errors.party && (
              <p className="mt-1 text-sm text-red-600">{errors.party.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description/Manifesto
            </label>
            <textarea
              {...register('manifesto', { 
                required: 'Manifesto is required',
                minLength: {
                  value: 20,
                  message: 'Manifesto must be at least 20 characters'
                }
              })}
              rows={4}
              className={`input-field ${errors.manifesto ? 'border-red-500' : ''}`}
              placeholder="Describe the candidate's background, goals, and manifesto"
            />
            {errors.manifesto && (
              <p className="mt-1 text-sm text-red-600">{errors.manifesto.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Candidate Photo
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Image className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="file"
                accept="image/*"
                {...register('image', { 
                  required: 'Candidate photo is required',
                  validate: {
                    fileSize: (files) => {
                      if (files[0]) {
                        return files[0].size <= 5 * 1024 * 1024 || 'File size must be less than 5MB';
                      }
                      return true;
                    },
                    fileType: (files) => {
                      if (files[0]) {
                        return ['image/jpeg', 'image/png', 'image/jpg'].includes(files[0].type) || 
                               'Only JPEG, PNG, and JPG files are allowed';
                      }
                      return true;
                    }
                  }
                })}
                onChange={handleImageChange}
                className={`input-field pl-10 ${errors.image ? 'border-red-500' : ''}`}
              />
            </div>
            {errors.image && (
              <p className="mt-1 text-sm text-red-600">{errors.image.message}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Accepted formats: JPEG, PNG, JPG (max 5MB)
            </p>
          </div>

          {imagePreview && (
            <div className="mt-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Photo Preview
              </label>
              <div className="relative w-32 h-32 mx-auto">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-full object-cover rounded-lg border"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Matric Number
            </label>
            <input
              type="text"
                                  {...register('matricNumber', {
                      required: 'Matric number is required',
                      pattern: {
                        value: /^[A-Z0-9\/]+$/,
                        message: 'Matric number can only contain letters, numbers, and forward slashes'
                      }
                    })}
              className={`input-field ${errors.matricNumber ? 'border-red-500' : ''}`}
              placeholder="Enter candidate's matric number"
            />
            {errors.matricNumber && (
              <p className="mt-1 text-sm text-red-600">{errors.matricNumber.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Level/Year
            </label>
            <select
              {...register('level', { required: 'Level is required' })}
              className="input-field"
            >
              <option value="">Select level</option>
              <option value="100">100 Level</option>
              <option value="200">200 Level</option>
              <option value="300">300 Level</option>
              <option value="400">400 Level</option>
              <option value="500">500 Level</option>
            </select>
            {errors.level && (
              <p className="mt-1 text-sm text-red-600">{errors.level.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Department
            </label>
            <input
              type="text"
              {...register('department', { 
                required: 'Department is required',
                minLength: {
                  value: 2,
                  message: 'Department must be at least 2 characters'
                }
              })}
              className={`input-field ${errors.department ? 'border-red-500' : ''}`}
              placeholder="Enter candidate's department"
            />
            {errors.department && (
              <p className="mt-1 text-sm text-red-600">{errors.department.message}</p>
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
              Active candidate (can receive votes)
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
              {isLoading ? 'Creating...' : 'Add Candidate'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateCandidateModal;
