import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Vote as VoteIcon, CheckCircle, XCircle, User, Award, Calendar } from 'lucide-react';
import axios from 'axios';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const Vote = () => {
  const { id: electionId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [election, setElection] = useState(null);
  const [posts, setPosts] = useState([]);
  const [candidates, setCandidates] = useState({});
  const [selectedCandidates, setSelectedCandidates] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [isEligible, setIsEligible] = useState(true);
  const [eligibilityReason, setEligibilityReason] = useState(null);
  const [votedPostIds, setVotedPostIds] = useState([]);

  useEffect(() => {
    fetchElectionData();
  }, [electionId]);

  const fetchElectionData = async () => {
    try {
      const [electionResponse, postsResponse, eligibilityResponse] = await Promise.all([
        axios.get(`/api/elections/${electionId}`),
        axios.get(`/api/elections/${electionId}/posts`),
        axios.get(`/api/elections/${electionId}/eligibility`)
      ]);

      setElection(electionResponse.data.election);
      setPosts(postsResponse.data);
      setIsEligible(eligibilityResponse.data.isEligible);
      setEligibilityReason(eligibilityResponse.data.eligibilityReason);
      setHasVoted(eligibilityResponse.data.hasVoted);
      setVotedPostIds(eligibilityResponse.data.votedPostIds || []);

      // Fetch candidates for each post
      const candidatesData = {};
      for (const post of postsResponse.data) {
        try {
          console.log(`Fetching candidates for post ${post.id}`);
          const candidatesResponse = await axios.get(`/api/elections/posts/${post.id}/candidates`);
          console.log(`Candidates for post ${post.id}:`, candidatesResponse.data);
          // Log image URLs for debugging
          candidatesResponse.data.forEach(candidate => {
            console.log(`Candidate ${candidate.name} image URL:`, candidate.image_url);
          });
          candidatesData[post.id] = candidatesResponse.data;
        } catch (error) {
          console.error(`Error fetching candidates for post ${post.id}:`, error);
          candidatesData[post.id] = [];
        }
      }
      setCandidates(candidatesData);
    } catch (error) {
      console.error('Error fetching election data:', error);
      toast.error('Failed to load election data');
    } finally {
      setLoading(false);
    }
  };

  const handleCandidateSelect = (postId, candidateId) => {
    setSelectedCandidates(prev => ({
      ...prev,
      [postId]: candidateId
    }));
  };

  const handleSubmitVote = async () => {
    if (!user) {
      toast.error('You must be logged in to vote');
      return;
    }

    // Validate that user has selected at least one candidate
    const selectedVotes = Object.entries(selectedCandidates).filter(([postId, candidateId]) => candidateId);
    if (selectedVotes.length === 0) {
      toast.error('Please select at least one candidate to vote');
      return;
    }

    setSubmitting(true);
    try {
      const votes = selectedVotes.map(([postId, candidateId]) => ({
        post_id: parseInt(postId),
        candidate_id: parseInt(candidateId)
      }));

      const response = await axios.post(`/api/elections/${electionId}/vote`, { votes });
      console.log('Vote submission response:', response.data);
      toast.success('Your vote has been submitted successfully!');
      setHasVoted(true);
      
      // Redirect to thank you page after a short delay
      setTimeout(() => {
        console.log('Redirecting to thank you page...');
        navigate(`/elections/${electionId}/thank-you`);
      }, 2000);
    } catch (error) {
      console.error('Error submitting vote:', error);
      toast.error(error.response?.data?.error || 'Failed to submit vote');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!election) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Election Not Found</h2>
          <p className="text-gray-600">The election you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  if (hasVoted && votedPostIds.length === posts.length) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Already Voted</h2>
          <p className="text-gray-600 mb-4">You have already voted for all positions in this election.</p>
          <button
            onClick={() => navigate(`/elections/${electionId}/results`)}
            className="btn-primary"
          >
            View Results
          </button>
        </div>
      </div>
    );
  }

  if (!isEligible) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Not Eligible</h2>
          <p className="text-gray-600 mb-4">
            {eligibilityReason || 'You are not eligible to vote in this election.'}
          </p>
          <button
            onClick={() => navigate('/elections')}
            className="btn-primary"
          >
            Back to Elections
          </button>
        </div>
      </div>
    );
  }

  const currentTime = new Date();
  const startTime = new Date(election.start_date);
  const endTime = new Date(election.end_date);

  if (currentTime < startTime) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Calendar className="h-12 w-12 text-blue-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Voting Not Started</h2>
          <p className="text-gray-600">
            Voting will begin on {startTime.toLocaleDateString()} at {startTime.toLocaleTimeString()}
          </p>
        </div>
      </div>
    );
  }

  if (currentTime > endTime) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Voting Ended</h2>
          <p className="text-gray-600 mb-4">
            Voting ended on {endTime.toLocaleDateString()} at {endTime.toLocaleTimeString()}
          </p>
          <button
            onClick={() => navigate(`/elections/${electionId}/results`)}
            className="btn-primary"
          >
            View Results
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Election Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{election.title}</h1>
              <p className="text-gray-600 mt-2">{election.description}</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">Voting ends</div>
              <div className="text-lg font-semibold text-gray-900">
                {endTime.toLocaleDateString()}
              </div>
              <div className="text-sm text-gray-500">
                {endTime.toLocaleTimeString()}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <Calendar className="h-4 w-4" />
              <span>Started: {startTime.toLocaleDateString()}</span>
            </div>
            <div className="flex items-center space-x-1">
              <VoteIcon className="h-4 w-4" />
              <span>{posts.length} position{posts.length !== 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>

        {/* Voting Form */}
        <form onSubmit={(e) => { e.preventDefault(); handleSubmitVote(); }}>
          <div className="space-y-8">
                         {posts.map((post) => {
               const hasVotedForPost = votedPostIds.includes(post.id);
               return (
                 <div key={post.id} className={`bg-white rounded-lg shadow-sm p-6 ${hasVotedForPost ? 'opacity-75' : ''}`}>
                   <div className="mb-6">
                     <div className="flex items-center justify-between">
                       <h2 className="text-2xl font-bold text-gray-900 mb-2">{post.title}</h2>
                       {hasVotedForPost && (
                         <div className="flex items-center space-x-2 text-green-600">
                           <CheckCircle className="h-5 w-5" />
                           <span className="text-sm font-medium">Voted</span>
                         </div>
                       )}
                     </div>
                     <p className="text-gray-600">{post.description}</p>
                   </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {candidates[post.id] && candidates[post.id].length > 0 ? (
                    candidates[post.id].map((candidate) => (
                                             <div
                         key={candidate.id}
                         className={`border-2 rounded-lg p-4 transition-all ${
                           hasVotedForPost 
                             ? 'border-gray-300 bg-gray-100 cursor-not-allowed'
                             : selectedCandidates[post.id] === candidate.id
                             ? 'border-blue-500 bg-blue-50 cursor-pointer'
                             : 'border-gray-200 hover:border-gray-300 cursor-pointer'
                         }`}
                         onClick={() => !hasVotedForPost && handleCandidateSelect(post.id, candidate.id)}
                       >
                                                 <div className="text-center">
                           {candidate.image_url ? (
                             <img
                               src={candidate.image_url}
                               alt={candidate.name}
                               className="w-24 h-24 rounded-full object-cover mx-auto mb-3 border-2 border-gray-200"
                               onError={(e) => {
                                 console.error('Image failed to load:', candidate.image_url);
                                 e.target.style.display = 'none';
                                 e.target.nextSibling.style.display = 'flex';
                               }}
                               onLoad={() => {
                                 console.log('Image loaded successfully:', candidate.image_url);
                               }}
                             />
                           ) : null}
                           <div className={`w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center mx-auto mb-3 ${candidate.image_url ? 'hidden' : ''}`}>
                             <User className="h-8 w-8 text-gray-400" />
                           </div>
                          
                          <h3 className="font-semibold text-gray-900 mb-1">{candidate.name}</h3>
                          <p className="text-sm text-gray-600 mb-2">{candidate.party}</p>
                          <p className="text-xs text-gray-500 mb-3">
                            {candidate.level} • {candidate.department}
                          </p>
                          
                          <p className="text-sm text-gray-700 line-clamp-3">
                            {candidate.manifesto}
                          </p>

                          {selectedCandidates[post.id] === candidate.id && (
                            <div className="mt-3">
                              <CheckCircle className="h-6 w-6 text-blue-500 mx-auto" />
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full text-center py-8">
                      <p className="text-gray-500">No candidates available for this position.</p>
                    </div>
                  )}
                </div>

                                 {!selectedCandidates[post.id] && !hasVotedForPost && (
                   <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                     <p className="text-sm text-yellow-800">
                       Please select a candidate for {post.title}
                     </p>
                   </div>
                 )}
               </div>
             );
           })}
          </div>

          {/* Submit Button */}
          <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
                             <div>
                 <h3 className="text-lg font-semibold text-gray-900">Review Your Selections</h3>
                 <p className="text-sm text-gray-600 mt-1">
                   You have selected {Object.entries(selectedCandidates).filter(([postId, candidateId]) => candidateId).length} out of {posts.filter(post => !votedPostIds.includes(post.id)).length} remaining positions
                 </p>
               </div>
               <button
                 type="submit"
                 disabled={submitting || Object.entries(selectedCandidates).filter(([postId, candidateId]) => candidateId).length === 0}
                 className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
               >
                <VoteIcon className="h-5 w-5" />
                <span>{submitting ? 'Submitting...' : 'Submit Vote'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Vote;
