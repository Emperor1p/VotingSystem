import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ArrowLeft, Users, Vote as VoteIcon, Trophy, TrendingUp, Clock, Award } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const Results = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [election, setElection] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [totalUniqueVoters, setTotalUniqueVoters] = useState(0);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const [electionRes, resultsRes] = await Promise.all([
          axios.get(`/api/elections/${id}`),
          axios.get(`/api/elections/${id}/results`)
        ]);

        setElection(electionRes.data.election);
        
        // Use the new grouped results structure
        const groupedResults = {};
        resultsRes.data.results.forEach(postResult => {
          groupedResults[postResult.post_title] = postResult.candidates;
        });
        
        setResults(groupedResults);
        
        // Store total unique voters
        setTotalUniqueVoters(resultsRes.data.totalUniqueVoters || 0);
      } catch (error) {
        console.error('Error fetching results:', error);
        if (error.response?.status === 403) {
          toast.error('Results are not available yet. They will be shown after the election ends.');
        } else {
          toast.error('Failed to load election results');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [id]);

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16', '#F97316'];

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
      case 'ended': return <Trophy className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!election) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 text-red-500 mx-auto mb-4">⚠️</div>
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

  const canViewResults = election.status === 'ended' || user?.role === 'admin' || user?.role === 'moderator';

  if (!canViewResults) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center mb-4">
            <Link
              to={`/elections/${id}`}
              className="inline-flex items-center text-blue-600 hover:text-blue-700 mr-4"
            >
              <ArrowLeft className="w-5 h-5 mr-1" />
              Back to Election
            </Link>
          </div>
          
          <div className="text-center py-12">
            <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Results Not Available</h2>
            <p className="text-gray-600 mb-4">
              Results will be available after the election ends on{' '}
              {format(new Date(election.end_date), 'MMM dd, yyyy HH:mm')}
            </p>
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(election.status)}`}>
              {getStatusIcon(election.status)}
              <span className="ml-1 capitalize">{election.status}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!results || Object.keys(results).length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center mb-4">
            <Link
              to={`/elections/${id}`}
              className="inline-flex items-center text-blue-600 hover:text-blue-700 mr-4"
            >
              <ArrowLeft className="w-5 h-5 mr-1" />
              Back to Election
            </Link>
          </div>
          
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No Results Available</h2>
            <p className="text-gray-600">No votes have been cast in this election yet.</p>
          </div>
        </div>
      </div>
    );
  }

  // Calculate total votes across all posts
  const totalVotes = Object.values(results).reduce((sum, postCandidates) => {
    return sum + postCandidates.reduce((postSum, candidate) => postSum + candidate.vote_count, 0);
  }, 0);

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center mb-4">
          <Link
            to={`/elections/${id}`}
            className="inline-flex items-center text-blue-600 hover:text-blue-700 mr-4"
          >
            <ArrowLeft className="w-5 h-5 mr-1" />
            Back to Election
          </Link>
        </div>
        
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
            <Trophy className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Election Results</h1>
          <p className="text-gray-600 text-lg mb-4">{election.title}</p>
          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(election.status)}`}>
            {getStatusIcon(election.status)}
            <span className="ml-1 capitalize">{election.status}</span>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <VoteIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Votes</p>
              <p className="text-2xl font-bold text-gray-900">{totalVotes}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Unique Voters</p>
              <p className="text-2xl font-bold text-gray-900">{totalUniqueVoters}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <Award className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Positions</p>
              <p className="text-2xl font-bold text-gray-900">{Object.keys(results).length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Candidates</p>
              <p className="text-2xl font-bold text-gray-900">
                {Object.values(results).reduce((sum, postCandidates) => sum + postCandidates.length, 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Results by Position */}
      <div className="space-y-6">
        {Object.entries(results).map(([postTitle, candidates], postIndex) => {
          const postTotalVotes = candidates.reduce((sum, candidate) => sum + candidate.vote_count, 0);
          const winner = candidates.reduce((max, candidate) => 
            candidate.vote_count > max.vote_count ? candidate : max
          );

          const chartData = candidates.map((candidate, index) => ({
            name: candidate.name,
            votes: candidate.vote_count,
            percentage: postTotalVotes > 0 ? ((candidate.vote_count / postTotalVotes) * 100).toFixed(1) : 0,
            color: COLORS[index % COLORS.length]
          }));

          return (
            <div key={postTitle} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{postTitle}</h2>
                <p className="text-gray-600">Total votes: {postTotalVotes}</p>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Bar Chart */}
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Vote Distribution</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="votes" fill="#3B82F6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Pie Chart */}
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Vote Percentage</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percentage }) => `${name}: ${percentage}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="votes"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Detailed Results */}
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Candidate Results</h3>
                <div className="space-y-4">
                  {candidates
                    .sort((a, b) => b.vote_count - a.vote_count)
                    .map((candidate, index) => {
                      const percentage = postTotalVotes > 0 ? ((candidate.vote_count / postTotalVotes) * 100).toFixed(1) : 0;
                      const isWinner = candidate.vote_count === winner.vote_count;
                      
                      return (
                        <div
                          key={candidate.id}
                          className={`border rounded-lg p-4 ${
                            isWinner ? 'border-yellow-300 bg-yellow-50' : 'border-gray-200'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                                isWinner ? 'bg-yellow-500 text-white' : 'bg-gray-200 text-gray-700'
                              }`}>
                                {index + 1}
                              </div>
                              <div className="ml-4 flex items-center">
                                {candidate.image_url ? (
                                  <img
                                    src={candidate.image_url}
                                    alt={candidate.name}
                                    className="w-12 h-12 rounded-full object-cover mr-3"
                                    onError={(e) => {
                                      e.target.style.display = 'none';
                                      e.target.nextSibling.style.display = 'flex';
                                    }}
                                  />
                                ) : null}
                                <div className={`w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center mr-3 ${candidate.image_url ? 'hidden' : ''}`}>
                                  <span className="text-gray-600 font-semibold text-sm">
                                    {candidate.name?.charAt(0)}
                                  </span>
                                </div>
                                <div>
                                  <div className="flex items-center">
                                    <h4 className="font-semibold text-gray-900 text-lg">{candidate.name}</h4>
                                    {isWinner && (
                                      <Trophy className="w-5 h-5 text-yellow-600 ml-2" />
                                    )}
                                  </div>
                                  <p className="text-gray-600">{candidate.party || 'Independent'}</p>
                                </div>
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <p className="text-2xl font-bold text-gray-900">{candidate.vote_count}</p>
                              <p className="text-sm text-gray-600">{percentage}%</p>
                            </div>
                          </div>
                          
                          {/* Progress Bar */}
                          <div className="mt-3">
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Election Info */}
      <div className="bg-gray-50 rounded-lg p-6 mt-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Election Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
          <div>
            <span className="font-medium">Start Date:</span> {format(new Date(election.start_date), 'MMM dd, yyyy HH:mm')}
          </div>
          <div>
            <span className="font-medium">End Date:</span> {format(new Date(election.end_date), 'MMM dd, yyyy HH:mm')}
          </div>
          <div>
            <span className="font-medium">Description:</span> {election.description}
          </div>
          <div>
            <span className="font-medium">Status:</span> {election.status}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Results;
