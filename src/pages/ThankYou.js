import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, ArrowLeft, Award, Users } from 'lucide-react';
import axios from 'axios';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const ThankYou = () => {
  const { id: electionId } = useParams();
  const navigate = useNavigate();
  
  const [election, setElection] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchElectionData();
  }, [electionId]);

  const fetchElectionData = async () => {
    try {
      const response = await axios.get(`/api/elections/${electionId}`);
      setElection(response.data.election);
    } catch (error) {
      console.error('Error fetching election data:', error);
      toast.error('Failed to load election data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!election) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Election Not Found</h2>
          <p className="text-gray-600">The election you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
          {/* Success Icon */}
          <div className="mb-6">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
          </div>

          {/* Thank You Message */}
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Thank You for Voting!
          </h1>
          
          <p className="text-lg text-gray-600 mb-6">
            Your vote has been successfully recorded for the{' '}
            <span className="font-semibold text-blue-600">{election.title}</span> election.
          </p>

          {/* Election Info */}
          <div className="bg-blue-50 rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Election Details</h2>
            <div className="space-y-2 text-gray-600">
              <p><span className="font-medium">Title:</span> {election.title}</p>
              {election.description && (
                <p><span className="font-medium">Description:</span> {election.description}</p>
              )}
              <p><span className="font-medium">Status:</span> 
                <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                  election.status === 'active' ? 'bg-green-100 text-green-800' :
                  election.status === 'ended' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {election.status.charAt(0).toUpperCase() + election.status.slice(1)}
                </span>
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
           
            
            <button
              onClick={() => navigate('/')}
              className="btn-secondary flex items-center justify-center space-x-2"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>Back to Home</span>
            </button>
          </div>

          {/* Additional Info */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="flex items-center justify-center space-x-1 text-sm text-gray-500">
              <Users className="h-4 w-4" />
              <span>Your vote has been recorded and will be included in the final results.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThankYou;

