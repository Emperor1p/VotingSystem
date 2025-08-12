import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Calendar, Users, Vote as VoteIcon, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const ElectionDetail = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [election, setElection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasVoted, setHasVoted] = useState(false);
  const [isEligible, setIsEligible] = useState(false);
  const [eligibilityReason, setEligibilityReason] = useState(null);

  useEffect(() => {
    const fetchElectionDetails = async () => {
      try {
        const [electionRes, hasVotedRes, eligibilityRes] = await Promise.all([
          axios.get(`/api/elections/${id}`),
          isAuthenticated ? axios.get(`/api/votes/check/${id}`) : Promise.resolve({ data: { hasVoted: false } }),
          isAuthenticated ? axios.get(`/api/votes/eligibility/${id}`) : Promise.resolve({ data: { isEligible: false } })
        ]);

        setElection(electionRes.data.election);
        setHasVoted(hasVotedRes.data.hasVoted);
        setIsEligible(eligibilityRes.data.isEligible);
        setEligibilityReason(eligibilityRes.data.eligibilityReason);
      } catch (error) {
        console.error('Error fetching election details:', error);
        toast.error('Failed to load election details');
      } finally {
        setLoading(false);
      }
    };

    fetchElectionDetails();
  }, [id, isAuthenticated]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming': return 'text-blue-600 bg-blue-100';
      case 'active': return 'text-green-600 bg-green-100';
      case 'ended': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'upcoming': return <Clock className="w-4 h-4" />;
      case 'active': return <VoteIcon className="w-4 h-4" />;
      case 'ended': return <CheckCircle className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!election) {
    return (
      <div className="text-center py-12">
        <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Election Not Found</h2>
        <p className="text-gray-600 mb-6">The election you're looking for doesn't exist or has been removed.</p>
        <Link
          to="/elections"
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Back to Elections
        </Link>
      </div>
    );
  }

  const canVote = isAuthenticated && user?.isVerified && isEligible && !hasVoted && election.status === 'active';
  const canViewResults = election.status === 'ended' || user?.role === 'admin' || user?.role === 'moderator';

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{election.title}</h1>
            <p className="text-gray-600 text-lg">{election.description}</p>
          </div>
          <div className={`flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(election.status)}`}>
            {getStatusIcon(election.status)}
            <span className="ml-1 capitalize">{election.status}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
          <div className="flex items-center">
            <Calendar className="w-4 h-4 mr-2" />
            <span>Starts: {format(new Date(election.start_date), 'MMM dd, yyyy HH:mm')}</span>
          </div>
          <div className="flex items-center">
            <Calendar className="w-4 h-4 mr-2" />
            <span>Ends: {format(new Date(election.end_date), 'MMM dd, yyyy HH:mm')}</span>
          </div>
          <div className="flex items-center">
            <Users className="w-4 h-4 mr-2" />
            <span>{election.candidates?.length || 0} Candidates</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3 mb-6">
        {canVote && (
          <Link
            to={`/elections/${id}/vote`}
            className="inline-flex items-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
                         <VoteIcon className="w-5 h-5 mr-2" />
             Cast Your Vote
          </Link>
        )}

        {/* {canViewResults && (
          <Link
            to={`/elections/${id}/results`}
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            <CheckCircle className="w-5 h-5 mr-2" />
            View Results
          </Link>
        )} */}

        {!isAuthenticated && election.status === 'active' && (
          <button
            onClick={() => navigate('/login')}
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Login to Vote
          </button>
        )}

        {isAuthenticated && !user?.isVerified && election.status === 'active' && (
          <div className="inline-flex items-center px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg">
            <AlertCircle className="w-4 h-4 mr-2" />
            Account verification required to vote
          </div>
        )}

        {hasVoted && (
          <div className="inline-flex items-center px-4 py-2 bg-green-100 text-green-800 rounded-lg">
            <CheckCircle className="w-4 h-4 mr-2" />
            You have already voted
          </div>
        )}

        {isAuthenticated && !isEligible && election.status === 'active' && (
          <div className="inline-flex items-center px-4 py-2 bg-red-100 text-red-800 rounded-lg">
            <XCircle className="w-4 h-4 mr-2" />
            {eligibilityReason || 'You are not eligible to vote in this election'}
          </div>
        )}
      </div>

      {/* Candidates */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Candidates</h2>
        
        {election.candidates && election.candidates.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {election.candidates.map((candidate) => (
              <div
                key={candidate.id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center mb-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-lg">
                    {candidate.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="ml-3">
                    <h3 className="font-semibold text-gray-900">{candidate.name}</h3>
                    <p className="text-sm text-gray-600">{candidate.party || 'Independent'}</p>
                  </div>
                </div>
                {candidate.bio && (
                  <p className="text-sm text-gray-600 line-clamp-3">{candidate.bio}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No candidates have been added to this election yet.</p>
          </div>
        )}
      </div>

      {/* Election Rules */}
      {election.rules && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Election Rules</h2>
          <div className="prose prose-sm max-w-none">
            <p className="text-gray-600 whitespace-pre-wrap">{election.rules}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ElectionDetail;
