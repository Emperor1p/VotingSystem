import React, { useState, useEffect } from 'react';
import { X, Calendar, FileText, GraduationCap } from 'lucide-react';
import { useForm } from 'react-hook-form';
import axios from 'axios';

const CreateElectionModal = ({ onClose, onSubmit }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [faculties, setFaculties] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [programmes, setProgrammes] = useState([]);
  const [selectedFaculty, setSelectedFaculty] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedProgramme, setSelectedProgramme] = useState('');
  const [eligibilityType, setEligibilityType] = useState('all'); // 'all', 'faculty', 'department', 'programme'

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm();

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
    if (selectedFaculty && (eligibilityType === 'faculty' || eligibilityType === 'department')) {
      const fetchDepartments = async () => {
        try {
          console.log(`Fetching departments for faculty ${selectedFaculty}`);
          const response = await axios.get(`/api/academic/faculties/${selectedFaculty}/departments`);
          console.log('Departments fetched:', response.data);
          setDepartments(response.data);
        } catch (error) {
          console.error('Error fetching departments:', error);
        }
      };
      fetchDepartments();
    } else {
      setDepartments([]);
    }
  }, [selectedFaculty, eligibilityType]);

  // Fetch programmes when department changes
  useEffect(() => {
    if (selectedDepartment && (eligibilityType === 'department' || eligibilityType === 'programme')) {
      const fetchProgrammes = async () => {
        try {
          console.log(`Fetching programmes for department ${selectedDepartment}`);
          const response = await axios.get(`/api/academic/departments/${selectedDepartment}/programmes`);
          console.log('Programmes fetched:', response.data);
          setProgrammes(response.data);
        } catch (error) {
          console.error('Error fetching programmes:', error);
        }
      };
      fetchProgrammes();
    } else {
      setProgrammes([]);
    }
  }, [selectedDepartment, eligibilityType]);

  const handleFormSubmit = async (data) => {
    setIsLoading(true);
    try {
      const electionData = {
        ...data,
        eligibilityType,
        facultyId: eligibilityType === 'faculty' ? selectedFaculty : null,
        departmentId: eligibilityType === 'department' ? selectedDepartment : null,
        programmeId: eligibilityType === 'programme' ? selectedProgramme : null
      };
      console.log('Creating election with eligibility data:', electionData);
      await onSubmit(electionData);
    } catch (error) {
      console.error('Error creating election:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-6 border-b border-gray-200 flex-shrink-0">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">Create New Election</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Election Title
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FileText className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                {...register('title', { 
                  required: 'Election title is required',
                  minLength: {
                    value: 5,
                    message: 'Title must be at least 5 characters'
                  }
                })}
                className={`input-field pl-10 ${errors.title ? 'border-red-500' : ''}`}
                placeholder="Enter election title"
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
              placeholder="Enter election description"
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calendar className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="datetime-local"
                  {...register('startDate', { required: 'Start date is required' })}
                  className={`input-field pl-10 ${errors.startDate ? 'border-red-500' : ''}`}
                />
              </div>
              {errors.startDate && (
                <p className="mt-1 text-sm text-red-600">{errors.startDate.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Date
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calendar className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="datetime-local"
                  {...register('endDate', { required: 'End date is required' })}
                  className={`input-field pl-10 ${errors.endDate ? 'border-red-500' : ''}`}
                />
              </div>
              {errors.endDate && (
                <p className="mt-1 text-sm text-red-600">{errors.endDate.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              {...register('status', { required: 'Status is required' })}
              className="input-field"
            >
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="ended">Ended</option>
            </select>
          </div>

          <div className="flex items-center">
            <input
              id="is-public"
              type="checkbox"
              {...register('isPublic')}
              defaultChecked
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="is-public" className="ml-2 block text-sm text-gray-900">
              Public election (visible to all users)
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Voter Eligibility
            </label>
            <div className="space-y-3">
              <div className="flex items-center">
                <input
                  id="eligibility-all"
                  type="radio"
                  name="eligibilityType"
                  value="all"
                  checked={eligibilityType === 'all'}
                  onChange={(e) => setEligibilityType(e.target.value)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <label htmlFor="eligibility-all" className="ml-2 block text-sm text-gray-900">
                  All students can vote
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  id="eligibility-faculty"
                  type="radio"
                  name="eligibilityType"
                  value="faculty"
                  checked={eligibilityType === 'faculty'}
                  onChange={(e) => setEligibilityType(e.target.value)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <label htmlFor="eligibility-faculty" className="ml-2 block text-sm text-gray-900">
                  Specific faculty only
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  id="eligibility-department"
                  type="radio"
                  name="eligibilityType"
                  value="department"
                  checked={eligibilityType === 'department'}
                  onChange={(e) => setEligibilityType(e.target.value)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <label htmlFor="eligibility-department" className="ml-2 block text-sm text-gray-900">
                  Specific department only
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  id="eligibility-programme"
                  type="radio"
                  name="eligibilityType"
                  value="programme"
                  checked={eligibilityType === 'programme'}
                  onChange={(e) => setEligibilityType(e.target.value)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <label htmlFor="eligibility-programme" className="ml-2 block text-sm text-gray-900">
                  Specific programme only
                </label>
              </div>
            </div>
          </div>

          {eligibilityType === 'faculty' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Faculty
              </label>
              <select
                value={selectedFaculty}
                onChange={(e) => setSelectedFaculty(e.target.value)}
                className="input-field"
              >
                <option value="">Select Faculty</option>
                {faculties.map((faculty) => (
                  <option key={faculty.id} value={faculty.id}>
                    {faculty.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {eligibilityType === 'department' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Faculty
                </label>
                <select
                  value={selectedFaculty}
                  onChange={(e) => setSelectedFaculty(e.target.value)}
                  className="input-field"
                >
                  <option value="">Select Faculty</option>
                  {faculties.map((faculty) => (
                    <option key={faculty.id} value={faculty.id}>
                      {faculty.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Department
                </label>
                <select
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  className="input-field"
                  disabled={!selectedFaculty}
                >
                  <option value="">Select Department</option>
                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          {eligibilityType === 'programme' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Faculty
                </label>
                <select
                  value={selectedFaculty}
                  onChange={(e) => setSelectedFaculty(e.target.value)}
                  className="input-field"
                >
                  <option value="">Select Faculty</option>
                  {faculties.map((faculty) => (
                    <option key={faculty.id} value={faculty.id}>
                      {faculty.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Department
                </label>
                <select
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  className="input-field"
                  disabled={!selectedFaculty}
                >
                  <option value="">Select Department</option>
                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Programme
                </label>
                <select
                  value={selectedProgramme}
                  onChange={(e) => setSelectedProgramme(e.target.value)}
                  className="input-field"
                  disabled={!selectedDepartment}
                >
                  <option value="">Select Programme</option>
                  {programmes.map((programme) => (
                    <option key={programme.id} value={programme.id}>
                      {programme.name}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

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
              {isLoading ? 'Creating...' : 'Create Election'}
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
};

export default CreateElectionModal;
