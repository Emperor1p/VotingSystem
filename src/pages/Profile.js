import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useForm } from 'react-hook-form';
import { User, Mail, Shield, Calendar, Eye, EyeOff, Hash, Camera, GraduationCap } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [faculties, setFaculties] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [programmes, setProgrammes] = useState([]);
  const [selectedFaculty, setSelectedFaculty] = useState(user?.facultyId || '');
  const [selectedDepartment, setSelectedDepartment] = useState(user?.departmentId || '');
  const [selectedProgramme, setSelectedProgramme] = useState(user?.programmeId || '');
  const [showVotingHistory, setShowVotingHistory] = useState(false);
  const [votingHistory, setVotingHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Quick Actions handlers
  const handleViewVotingHistory = async () => {
    try {
      setLoadingHistory(true);
      const response = await axios.get('/api/users/voting-history');
      setVotingHistory(response.data.votingHistory);
      setShowVotingHistory(true);
    } catch (error) {
      console.error('Error fetching voting history:', error);
      toast('Failed to load voting history', {
        icon: '❌',
        duration: 3000
      });
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleDownloadData = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get('/api/users/profile/data', {
        responseType: 'blob'
      });
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `user-data-${user.username}.json`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast('Data downloaded successfully!', {
        icon: '✅',
        duration: 3000
      });
    } catch (error) {
      console.error('Error downloading data:', error);
      toast('Failed to download data', {
        icon: '❌',
        duration: 3000
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone and will permanently remove all your data.')) {
      if (window.confirm('This is your final warning. Are you absolutely sure you want to delete your account?')) {
        // Implement account deletion
        toast('Account deletion feature is disabled for security reasons. Please contact an administrator.', {
          icon: '⚠️',
          duration: 5000
        });
      }
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm({
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      matricNumber: user?.matricNumber || ''
    }
  });

  // Fetch faculties on component mount
  useEffect(() => {
    const fetchFaculties = async () => {
      try {
        const response = await axios.get('/api/academic/faculties');
        setFaculties(response.data);
      } catch (error) {
        console.error('Error fetching faculties:', error);
      }
    };
    fetchFaculties();
  }, []);

  // Fetch departments when faculty changes
  useEffect(() => {
    if (selectedFaculty) {
      const fetchDepartments = async () => {
        try {
          const response = await axios.get(`/api/academic/faculties/${selectedFaculty}/departments`);
          setDepartments(response.data);
        } catch (error) {
          console.error('Error fetching departments:', error);
        }
      };
      fetchDepartments();
    } else {
      setDepartments([]);
    }
  }, [selectedFaculty]);

  // Fetch programmes when department changes
  useEffect(() => {
    if (selectedDepartment) {
      const fetchProgrammes = async () => {
        try {
          const response = await axios.get(`/api/academic/departments/${selectedDepartment}/programmes`);
          setProgrammes(response.data);
        } catch (error) {
          console.error('Error fetching programmes:', error);
        }
      };
      fetchProgrammes();
    } else {
      setProgrammes([]);
    }
  }, [selectedDepartment]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('firstName', data.firstName);
      formData.append('lastName', data.lastName);
      formData.append('email', data.email);
      
      if (profileImage) {
        formData.append('profileImage', profileImage);
      }

      const response = await axios.put('/api/auth/profile', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      toast('Profile updated successfully!', {
        icon: '✅',
        duration: 3000
      });
      
      // Update the user context with new data
      if (updateUser) {
        updateUser({
          ...user,
          ...data,
          profileImageUrl: response.data.user?.profileImageUrl || user.profileImageUrl
        });
      }
      
      setIsEditing(false);
      setProfileImage(null);
      setImagePreview(null);
    } catch (error) {
      toast('Failed to update profile', {
        icon: '❌',
        duration: 3000
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordChange = async (data) => {
    // Only proceed if both passwords are provided
    if (!data.currentPassword || !data.newPassword) {
      toast('Please provide both current and new passwords', {
        icon: '⚠️',
        duration: 3000
      });
      return;
    }

    setIsLoading(true);
    try {
      await axios.put('/api/auth/change-password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword
      });
      toast('Password changed successfully!', {
        icon: '✅',
        duration: 3000
      });
      reset();
    } catch (error) {
      toast('Failed to change password', {
        icon: '❌',
        duration: 3000
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
        <p className="mt-2 text-gray-600">
          Manage your account information and settings
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <div className="card">
            <div className="card-header">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Basic Information</h2>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  {isEditing ? 'Cancel' : 'Edit'}
                </button>
              </div>
            </div>

                         {!isEditing ? (
               <div className="space-y-4">
                 <div className="flex items-center space-x-4">
                   <div className="flex-shrink-0">
                     {user.profileImageUrl ? (
                       <img
                         src={user.profileImageUrl}
                         alt="Profile"
                         className="h-16 w-16 rounded-full object-cover border-2 border-gray-300"
                         onError={(e) => {
                           e.target.style.display = 'none';
                           e.target.nextSibling.style.display = 'flex';
                         }}
                       />
                     ) : null}
                     <div className={`h-16 w-16 rounded-full bg-gray-200 flex items-center justify-center border-2 border-gray-300 ${user.profileImageUrl ? 'hidden' : ''}`}>
                       <User className="h-8 w-8 text-gray-400" />
                     </div>
                   </div>
                   <div>
                     <p className="text-sm text-gray-500">Full Name</p>
                     <p className="text-gray-900">{user.firstName} {user.lastName}</p>
                   </div>
                 </div>
                <div className="flex items-center">
                  <Mail className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="text-gray-900">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <User className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm text-gray-500">Username</p>
                    <p className="text-gray-900">@{user.username}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Hash className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm text-gray-500">Matric Number</p>
                    <p className="text-gray-900">{user.matricNumber || 'Not provided'}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <GraduationCap className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm text-gray-500">Academic Information</p>
                    <p className="text-gray-900">
                      {user.facultyName ? `${user.facultyName}` : 'Not provided'}
                      {user.departmentName && ` • ${user.departmentName}`}
                      {user.programmeName && ` • ${user.programmeName}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Shield className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm text-gray-500">Role</p>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      user.role === 'admin' ? 'bg-red-100 text-red-800' :
                      user.role === 'moderator' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {user.role}
                    </span>
                  </div>
                </div>
                <div className="flex items-center">
                  <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm text-gray-500">Member Since</p>
                    <p className="text-gray-900">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    {...register('firstName', { required: 'First name is required' })}
                    className={`input-field ${errors.firstName ? 'border-red-500' : ''}`}
                  />
                  {errors.firstName && (
                    <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    {...register('lastName', { required: 'Last name is required' })}
                    className={`input-field ${errors.lastName ? 'border-red-500' : ''}`}
                  />
                  {errors.lastName && (
                    <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    {...register('email', { 
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address'
                      }
                    })}
                    className={`input-field ${errors.email ? 'border-red-500' : ''}`}
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Profile Image
                  </label>
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      {imagePreview ? (
                        <img
                          src={imagePreview}
                          alt="Profile preview"
                          className="h-16 w-16 rounded-full object-cover border-2 border-gray-300"
                        />
                      ) : user.profileImageUrl ? (
                        <img
                          src={user.profileImageUrl}
                          alt="Current profile"
                          className="h-16 w-16 rounded-full object-cover border-2 border-gray-300"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      {!imagePreview && (
                        <div className={`h-16 w-16 rounded-full bg-gray-200 flex items-center justify-center border-2 border-gray-300 ${user.profileImageUrl ? 'hidden' : ''}`}>
                          <Camera className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                      />
                      <p className="mt-1 text-xs text-gray-500">
                        Upload a new profile picture (JPG, PNG, GIF up to 5MB)
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn-primary"
                  >
                    {isLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Change Password */}
          <div className="card">
            <div className="card-header">
              <h2 className="text-xl font-bold text-gray-900">Change Password</h2>
            </div>
            <form onSubmit={handleSubmit(handlePasswordChange)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Password
                </label>
                <div className="relative">
                                   <input
                   type={showPassword ? 'text' : 'password'}
                   {...register('currentPassword')}
                   className={`input-field pr-10 ${errors.currentPassword ? 'border-red-500' : ''}`}
                 />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-400" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                </div>
                {errors.currentPassword && (
                  <p className="mt-1 text-sm text-red-600">{errors.currentPassword.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  New Password
                </label>
                                 <input
                   type="password"
                   {...register('newPassword', { 
                     minLength: {
                       value: 6,
                       message: 'Password must be at least 6 characters'
                     }
                   })}
                   className={`input-field ${errors.newPassword ? 'border-red-500' : ''}`}
                 />
                {errors.newPassword && (
                  <p className="mt-1 text-sm text-red-600">{errors.newPassword.message}</p>
                )}
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary"
              >
                {isLoading ? 'Changing Password...' : 'Change Password'}
              </button>
            </form>
          </div>
        </div>

        {/* Account Status */}
        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h2 className="text-xl font-bold text-gray-900">Account Status</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Verification Status</span>
                <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${
                  user.isVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {user.isVerified ? 'Verified' : 'Pending'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Account Type</span>
                <span className="text-sm font-medium text-gray-900 capitalize">
                  {user.role}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Member Since</span>
                <span className="text-sm text-gray-900">
                  {new Date(user.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="text-xl font-bold text-gray-900">Quick Actions</h2>
            </div>
            <div className="space-y-3">
              <button 
                onClick={handleViewVotingHistory}
                disabled={loadingHistory}
                className="w-full btn-secondary text-left"
              >
                {loadingHistory ? 'Loading...' : 'View Voting History'}
              </button>
              <button 
                onClick={handleDownloadData}
                disabled={isLoading}
                className="w-full btn-secondary text-left"
              >
                {isLoading ? 'Downloading...' : 'Download Data'}
              </button>
              <button 
                onClick={handleDeleteAccount}
                className="w-full btn-danger text-left"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Voting History Modal */}
      {showVotingHistory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">Voting History</h2>
              <button
                onClick={() => setShowVotingHistory(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {votingHistory.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No voting history found.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {votingHistory.map((vote) => (
                  <div key={vote.id} className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{vote.election_title}</h3>
                        <p className="text-sm text-gray-600">Position: {vote.post_title}</p>
                        <p className="text-sm text-gray-600">Candidate: {vote.candidate_name}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Voted on: {new Date(vote.vote_timestamp).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          Voted
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowVotingHistory(false)}
                className="btn-secondary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
