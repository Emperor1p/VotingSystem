import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { 
  Users, 
  Vote, 
  Settings, 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  CheckCircle, 
  XCircle,
  BarChart3,
  UserPlus,
  Calendar,
  Award,
  UserCheck,
  UserX,
  TrendingUp,
  Trophy,
  Download,
  Search,
  Filter,
  History
} from 'lucide-react';
import CreateUserModal from '../components/CreateUserModal';
import CreateElectionModal from '../components/CreateElectionModal';
import CreatePostModal from '../components/CreatePostModal';
import CreateCandidateModal from '../components/CreateCandidateModal';


// Users Tab Component
const UsersTab = ({ users, onRefresh, onCreateUser }) => {
  const handleApproveUser = async (userId, isVerified) => {
    try {
      await axios.patch(`/api/admin/users/${userId}/approve`, { isVerified });
      toast.success(isVerified ? 'User approved successfully' : 'User rejected successfully');
      onRefresh();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update user status');
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete user "${userName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await axios.delete(`/api/admin/users/${userId}`);
      toast.success('User deleted successfully');
      onRefresh();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to delete user');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-900">User Management</h2>
        <button onClick={onCreateUser} className="btn-primary flex items-center space-x-2">
          <Plus className="h-4 w-4" />
          <span>Create User</span>
        </button>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Matric Number
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Joined
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                          <span className="text-sm font-medium text-gray-700">
                            {user.first_name?.[0]}{user.last_name?.[0]}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {user.first_name} {user.last_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          @{user.username}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {user.matric_number}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      user.role === 'admin' ? 'bg-red-100 text-red-800' :
                      user.role === 'moderator' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {user.is_verified ? (
                      <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                        <UserCheck className="h-3 w-3 mr-1" />
                        Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                        <UserX className="h-3 w-3 mr-1" />
                        Pending
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      {!user.is_verified ? (
                        <button 
                          onClick={() => handleApproveUser(user.id, true)}
                          className="text-green-600 hover:text-green-900"
                          title="Approve User"
                        >
                          <UserCheck className="h-4 w-4" />
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleApproveUser(user.id, false)}
                          className="text-yellow-600 hover:text-yellow-900"
                          title="Reject User"
                        >
                          <UserX className="h-4 w-4" />
                        </button>
                      )}
                      <button className="text-blue-600 hover:text-blue-900">
                        <Edit className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteUser(user.id, `${user.first_name} ${user.last_name}`)}
                        disabled={user.role === 'admin'}
                        className={`${user.role === 'admin' ? 'text-gray-400 cursor-not-allowed' : 'text-red-600 hover:text-red-900'}`}
                        title={user.role === 'admin' ? 'Cannot delete admin users' : 'Delete User'}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Elections Tab Component
const ElectionsTab = ({ elections, onRefresh, onCreateElection, onUpdateStatus, onSelectElection }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredElections = elections.filter(election => {
    const matchesSearch = election.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         election.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || election.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-900">Election Management</h2>
        <button onClick={onCreateElection} className="btn-primary flex items-center space-x-2">
          <Plus className="h-4 w-4" />
          <span>Create Election</span>
        </button>
      </div>

      {/* Search and Filter */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search elections..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field pl-10 appearance-none"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="ended">Ended</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredElections.map((election) => (
          <div key={election.id} className="card">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{election.title}</h3>
              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                election.status === 'active' ? 'bg-green-100 text-green-800' :
                election.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                election.status === 'ended' ? 'bg-red-100 text-red-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {election.status}
              </span>
            </div>

            <p className="text-gray-600 text-sm mb-4">{election.description}</p>

            <div className="space-y-2 text-sm text-gray-500">
                          <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <span>Start: {new Date(election.start_date).toLocaleString()}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <span>End: {new Date(election.end_date).toLocaleString()}</span>
            </div>
            </div>

            <div className="mt-4 flex space-x-2">
              <button
                onClick={() => onSelectElection(election)}
                className="btn-secondary flex items-center space-x-1"
              >
                <Eye className="h-4 w-4" />
                <span>View</span>
              </button>
              <select
                value={election.status}
                onChange={(e) => onUpdateStatus(election.id, e.target.value)}
                className="text-sm border border-gray-300 rounded px-2 py-1"
              >
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="ended">Ended</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Candidates Tab Component
const CandidatesTab = ({ posts, candidates, selectedElection, selectedPost, onSelectPost, onCreatePost, onCreateCandidate }) => (
  <div className="space-y-6">
    <div className="flex justify-between items-center">
      <h2 className="text-xl font-bold text-gray-900">Candidate Management</h2>
      {selectedElection && (
        <button onClick={onCreatePost} className="btn-primary flex items-center space-x-2">
          <Plus className="h-4 w-4" />
          <span>Create Post</span>
        </button>
      )}
    </div>

    {selectedElection && (
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Posts for: {selectedElection.title}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {posts.map((post) => (
            <div key={post.id} className="border rounded-lg p-4">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-semibold text-gray-900">{post.title}</h4>
                <button
                  onClick={() => onSelectPost(post)}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  {selectedPost?.id === post.id ? 'Selected' : 'Select'}
                </button>
              </div>
              <p className="text-sm text-gray-600 mb-3">{post.description}</p>
              <div className="text-xs text-gray-500">
                Max Candidates: {post.max_candidates}
              </div>
            </div>
          ))}
        </div>
      </div>
    )}

    {selectedPost && (
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Candidates for: {selectedPost.title}
          </h3>
          <button onClick={onCreateCandidate} className="btn-primary flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>Add Candidate</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {candidates.map((candidate) => (
            <div key={candidate.id} className="border rounded-lg p-4">
              <div className="flex items-center space-x-3 mb-3">
                {candidate.image_url ? (
                  <img
                    src={candidate.image_url}
                    alt={candidate.name}
                    className="w-16 h-16 rounded-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div className={`w-16 h-16 rounded-full bg-gray-300 flex items-center justify-center ${candidate.image_url ? 'hidden' : ''}`}>
                  <span className="text-gray-600 font-semibold">
                    {candidate.name?.charAt(0)}
                  </span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{candidate.name}</h4>
                  <p className="text-sm text-gray-600">{candidate.matric_number}</p>
                </div>
              </div>
              <div className="text-sm text-gray-600 mb-2">
                <div>Level: {candidate.level}</div>
                <div>Department: {candidate.department}</div>
              </div>
              <p className="text-sm text-gray-700">{candidate.manifesto}</p>
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
);

// Results Tab Component
const ResultsTab = ({ elections }) => {
  const [selectedElection, setSelectedElection] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchResults = async (electionId) => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/admin/elections/${electionId}/results`);
      setResults(response.data);
    } catch (error) {
      console.error('Error fetching results:', error);
      toast.error('Failed to fetch results');
    } finally {
      setLoading(false);
    }
  };

  const handleElectionSelect = (election) => {
    setSelectedElection(election);
    fetchResults(election.id);
  };

  const downloadPDF = async () => {
    if (!selectedElection) {
      toast.error('Please select an election first');
      return;
    }

    try {
      const response = await axios.get(`/api/admin/elections/${selectedElection.id}/results/pdf`, {
        responseType: 'blob'
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `election-results-${selectedElection.title.replace(/[^a-zA-Z0-9]/g, '-')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('PDF downloaded successfully!');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast.error('Failed to download PDF');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-900">Election Results</h2>
        {selectedElection && results && (
          <button 
            onClick={downloadPDF}
            className="btn-secondary flex items-center space-x-2"
          >
            <Download className="h-4 w-4" />
            <span>Download PDF</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Election List */}
        <div className="lg:col-span-1">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Election</h3>
            <div className="space-y-2">
              {elections.map((election) => (
                <button
                  key={election.id}
                  onClick={() => handleElectionSelect(election)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    selectedElection?.id === election.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <h4 className="font-medium text-gray-900">{election.title}</h4>
                  <p className="text-sm text-gray-600">{election.status}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Display */}
        <div className="lg:col-span-2">
          {selectedElection && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Results for: {selectedElection.title}
              </h3>
              
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2 text-gray-600">Loading results...</p>
                </div>
              ) : results && results.results && results.results.length > 0 ? (
                <div className="space-y-6">
                  {/* Election Summary */}
                  <div className="bg-blue-50 rounded-lg p-4 mb-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                      <div>
                        <p className="text-sm text-gray-600">Total Positions</p>
                        <p className="text-2xl font-bold text-blue-600">{results.results.length}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Total Votes Cast</p>
                        <p className="text-2xl font-bold text-green-600">
                          {results.results.reduce((sum, post) => sum + post.total_votes, 0)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Total Unique Voters</p>
                        <p className="text-2xl font-bold text-purple-600">{results.totalUniqueVoters || 0}</p>
                      </div>
                    </div>
                  </div>
                  
                  {results.results.map((postResult) => {
                    const totalVotes = postResult.candidates.reduce((sum, c) => sum + c.vote_count, 0);
                    const winner = postResult.candidates.length > 0 ? 
                      postResult.candidates.reduce((max, c) => 
                        c.vote_count > max.vote_count ? c : max
                      ) : null;

                    return (
                      <div key={postResult.post_title} className="border rounded-lg p-4">
                        <h4 className="text-lg font-semibold text-gray-900 mb-3">{postResult.post_title}</h4>
                        <p className="text-sm text-gray-600 mb-4">Total votes: {totalVotes}</p>
                        
                        <div className="space-y-3">
                          {postResult.candidates
                            .sort((a, b) => b.vote_count - a.vote_count)
                            .map((candidate, index) => {
                              const percentage = totalVotes > 0 ? ((candidate.vote_count / totalVotes) * 100).toFixed(1) : 0;
                              const isWinner = winner && candidate.vote_count === winner.vote_count;
                              
                              return (
                                <div
                                  key={candidate.id}
                                  className={`flex items-center justify-between p-3 rounded-lg ${
                                    isWinner ? 'bg-yellow-50 border border-yellow-200' : 'bg-gray-50'
                                  }`}
                                >
                                  <div className="flex items-center">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                                      isWinner ? 'bg-yellow-500 text-white' : 'bg-gray-300 text-gray-700'
                                    }`}>
                                      {index + 1}
                                    </div>
                                    <div className="ml-3">
                                      <div className="flex items-center">
                                        <span className="font-medium text-gray-900">{candidate.name}</span>
                                        {isWinner && <Trophy className="w-4 h-4 text-yellow-600 ml-2" />}
                                      </div>
                                      <p className="text-sm text-gray-600">{candidate.party || 'Independent'}</p>
                                    </div>
                                  </div>
                                  
                                  <div className="text-right">
                                    <p className="text-lg font-bold text-gray-900">{candidate.vote_count}</p>
                                    <p className="text-sm text-gray-600">{percentage}%</p>
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No results available for this election.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Settings Tab Component
const SettingsTab = () => {
  const [settings, setSettings] = useState({
    systemName: 'Student Voting System',
    adminEmail: 'admin@votingsystem.com',
    sessionTimeout: 30,
    maxLoginAttempts: 5
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await axios.get('/api/admin/settings');
      setSettings({
        systemName: response.data.system_name || 'Student Voting System',
        adminEmail: response.data.admin_email || 'admin@votingsystem.com',
        sessionTimeout: response.data.session_timeout || 30,
        maxLoginAttempts: response.data.max_login_attempts || 5
      });
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleSaveGeneral = async () => {
    setLoading(true);
    try {
      await axios.patch('/api/admin/settings', {
        systemName: settings.systemName,
        adminEmail: settings.adminEmail
      });
      toast.success('General settings saved successfully');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSecurity = async () => {
    setLoading(true);
    try {
      await axios.patch('/api/admin/settings', {
        sessionTimeout: settings.sessionTimeout,
        maxLoginAttempts: settings.maxLoginAttempts
      });
      toast.success('Security settings saved successfully');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-900">System Settings</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">General Settings</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">System Name</label>
              <input
                type="text"
                value={settings.systemName}
                onChange={(e) => setSettings({...settings, systemName: e.target.value})}
                className="mt-1 input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Admin Email</label>
              <input
                type="email"
                value={settings.adminEmail}
                onChange={(e) => setSettings({...settings, adminEmail: e.target.value})}
                className="mt-1 input-field"
              />
            </div>
            <button 
              onClick={handleSaveGeneral}
              disabled={loading}
              className="btn-primary"
            >
              {loading ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Security Settings</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Session Timeout (minutes)</label>
              <input
                type="number"
                value={settings.sessionTimeout}
                onChange={(e) => setSettings({...settings, sessionTimeout: parseInt(e.target.value)})}
                className="mt-1 input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Max Login Attempts</label>
              <input
                type="number"
                value={settings.maxLoginAttempts}
                onChange={(e) => setSettings({...settings, maxLoginAttempts: parseInt(e.target.value)})}
                className="mt-1 input-field"
              />
            </div>
            <button 
              onClick={handleSaveSecurity}
              disabled={loading}
              className="btn-primary"
            >
              {loading ? 'Saving...' : 'Save Security'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// History Tab Component
const HistoryTab = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('all');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const response = await axios.get('/api/admin/audit-logs');
      setLogs(response.data);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
      toast.error('Failed to fetch audit logs');
    } finally {
      setLoading(false);
    }
  };

  const getActionIcon = (action) => {
    switch (action) {
      case 'CREATE_USER':
        return <UserPlus className="h-4 w-4 text-green-600" />;
      case 'DELETE_USER':
        return <Trash2 className="h-4 w-4 text-red-600" />;
      case 'CREATE_ELECTION':
        return <Vote className="h-4 w-4 text-blue-600" />;
      case 'UPDATE_ELECTION_STATUS':
        return <Edit className="h-4 w-4 text-yellow-600" />;
      case 'CREATE_POST':
        return <Award className="h-4 w-4 text-purple-600" />;
      case 'CREATE_CANDIDATE':
        return <UserCheck className="h-4 w-4 text-indigo-600" />;
      default:
        return <History className="h-4 w-4 text-gray-600" />;
    }
  };

  const getActionLabel = (action) => {
    switch (action) {
      case 'CREATE_USER':
        return 'User Created';
      case 'DELETE_USER':
        return 'User Deleted';
      case 'CREATE_ELECTION':
        return 'Election Created';
      case 'UPDATE_ELECTION_STATUS':
        return 'Election Status Updated';
      case 'CREATE_POST':
        return 'Post Created';
      case 'CREATE_CANDIDATE':
        return 'Candidate Created';
      default:
        return action;
    }
  };

  const getActionColor = (action) => {
    switch (action) {
      case 'CREATE_USER':
        return 'bg-green-100 text-green-800';
      case 'DELETE_USER':
        return 'bg-red-100 text-red-800';
      case 'CREATE_ELECTION':
        return 'bg-blue-100 text-blue-800';
      case 'UPDATE_ELECTION_STATUS':
        return 'bg-yellow-100 text-yellow-800';
      case 'CREATE_POST':
        return 'bg-purple-100 text-purple-800';
      case 'CREATE_CANDIDATE':
        return 'bg-indigo-100 text-indigo-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (log.admin_username && log.admin_username.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (log.table_name && log.table_name.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesAction = actionFilter === 'all' || log.action === actionFilter;
    return matchesSearch && matchesAction;
  });

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const parseJsonData = (data) => {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900">System History</h2>
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading audit logs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-900">System History</h2>
        <button onClick={fetchLogs} className="btn-secondary flex items-center space-x-2">
          <History className="h-4 w-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Search and Filter */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search actions, users, or tables..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="input-field pl-10 appearance-none"
            >
              <option value="all">All Actions</option>
              <option value="CREATE_USER">User Creation</option>
              <option value="DELETE_USER">User Deletion</option>
              <option value="CREATE_ELECTION">Election Creation</option>
              <option value="UPDATE_ELECTION_STATUS">Election Status Update</option>
              <option value="CREATE_POST">Post Creation</option>
              <option value="CREATE_CANDIDATE">Candidate Creation</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Action
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Admin
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Table
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Timestamp
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredLogs.map((log) => {
                const data = parseJsonData(log.new_values || log.old_values || '{}');
                return (
                  <tr key={log.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {getActionIcon(log.action)}
                        <span className={`ml-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getActionColor(log.action)}`}>
                          {getActionLabel(log.action)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {log.admin_first_name && log.admin_last_name 
                        ? `${log.admin_first_name} ${log.admin_last_name}`
                        : log.admin_username || 'Unknown'
                      }
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div className="max-w-xs">
                        {log.action === 'CREATE_USER' && (
                          <div>
                            <div><strong>Name:</strong> {data.first_name} {data.last_name}</div>
                            <div><strong>Username:</strong> {data.username}</div>
                            <div><strong>Role:</strong> {data.role}</div>
                          </div>
                        )}
                        {log.action === 'DELETE_USER' && (
                          <div>
                            <div><strong>Deleted:</strong> {data.deleted_user}</div>
                            <div><strong>Username:</strong> {data.username}</div>
                            <div><strong>Role:</strong> {data.role}</div>
                          </div>
                        )}
                        {log.action === 'CREATE_ELECTION' && (
                          <div>
                            <div><strong>Title:</strong> {data.title}</div>
                            <div><strong>Status:</strong> {data.eligibility_type || 'All users'}</div>
                          </div>
                        )}
                        {log.action === 'UPDATE_ELECTION_STATUS' && (
                          <div>
                            <div><strong>New Status:</strong> {data.status}</div>
                          </div>
                        )}
                        {log.action === 'CREATE_POST' && (
                          <div>
                            <div><strong>Title:</strong> {data.title}</div>
                            <div><strong>Max Candidates:</strong> {data.max_candidates}</div>
                          </div>
                        )}
                        {log.action === 'CREATE_CANDIDATE' && (
                          <div>
                            <div><strong>Name:</strong> {data.name}</div>
                            <div><strong>Party:</strong> {data.party}</div>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {log.table_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatTimestamp(log.timestamp)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Main Admin Component
const Admin = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [users, setUsers] = useState([]);
  const [elections, setElections] = useState([]);
  const [posts, setPosts] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateElection, setShowCreateElection] = useState(false);
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showCreateCandidate, setShowCreateCandidate] = useState(false);

  const [selectedElection, setSelectedElection] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersResponse, electionsResponse] = await Promise.all([
        axios.get('/api/admin/users'),
        axios.get('/api/admin/elections')
      ]);

      setUsers(usersResponse.data);
      setElections(electionsResponse.data);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateElection = async (electionData) => {
    try {
      await axios.post('/api/admin/elections', electionData);
      toast.success('Election created successfully');
      fetchData();
      setShowCreateElection(false);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create election');
    }
  };

  const handleCreateUser = async (userData) => {
    try {
      await axios.post('/api/admin/users', userData);
      toast.success('User created successfully');
      fetchData();
      setShowCreateUser(false);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create user');
    }
  };

  const handleCreatePost = async (postData) => {
    try {
      await axios.post(`/api/admin/elections/${selectedElection.id}/posts`, postData);
      toast.success('Post created successfully');
      fetchPosts(selectedElection.id);
      setShowCreatePost(false);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create post');
    }
  };

  const handleCreateCandidate = async (candidateData) => {
    try {
      const formData = new FormData();
      Object.keys(candidateData).forEach(key => {
        if (key === 'image' && candidateData[key]) {
          formData.append(key, candidateData[key]);
        } else {
          formData.append(key, candidateData[key]);
        }
      });

      await axios.post(`/api/admin/posts/${selectedPost.id}/candidates`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      toast.success('Candidate created successfully');
      fetchCandidates(selectedPost.id);
      setShowCreateCandidate(false);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create candidate');
    }
  };



  const fetchPosts = async (electionId) => {
    try {
      const response = await axios.get(`/api/admin/elections/${electionId}/posts`);
      setPosts(response.data);
    } catch (error) {
      console.error('Error fetching posts:', error);
    }
  };

  const fetchCandidates = async (postId) => {
    try {
      const response = await axios.get(`/api/admin/posts/${postId}/candidates`);
      setCandidates(response.data);
    } catch (error) {
      console.error('Error fetching candidates:', error);
    }
  };

  const handleUpdateElectionStatus = async (electionId, status) => {
    try {
      await axios.patch(`/api/admin/elections/${electionId}/status`, { status });
      toast.success('Election status updated successfully');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update election status');
    }
  };

  const handleSelectElection = (election) => {
    setSelectedElection(election);
    setSelectedPost(null);
    setCandidates([]);
    fetchPosts(election.id);
    setActiveTab('candidates'); // Automatically switch to candidates tab when viewing an election
  };

  const handleSelectPost = (post) => {
    setSelectedPost(post);
    fetchCandidates(post.id);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="mt-2 text-gray-600">Manage users, elections, and system settings</p>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'dashboard'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <BarChart3 className="h-5 w-5 inline mr-2" />
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'users'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Users className="h-5 w-5 inline mr-2" />
              Users
            </button>
            <button
              onClick={() => setActiveTab('elections')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'elections'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Vote className="h-5 w-5 inline mr-2" />
              Elections
            </button>
            <button
              onClick={() => setActiveTab('candidates')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'candidates'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Award className="h-5 w-5 inline mr-2" />
              Candidates
            </button>
            <button
              onClick={() => setActiveTab('results')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'results'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <TrendingUp className="h-5 w-5 inline mr-2" />
              Results
            </button>
                         <button
               onClick={() => setActiveTab('settings')}
               className={`py-2 px-1 border-b-2 font-medium text-sm ${
                 activeTab === 'settings'
                   ? 'border-blue-500 text-blue-600'
                   : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
               }`}
             >
               <Settings className="h-5 w-5 inline mr-2" />
               Settings
             </button>
             <button
               onClick={() => setActiveTab('history')}
               className={`py-2 px-1 border-b-2 font-medium text-sm ${
                 activeTab === 'history'
                   ? 'border-blue-500 text-blue-600'
                   : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
               }`}
             >
               <History className="h-5 w-5 inline mr-2" />
               History
             </button>
          </nav>
        </div>

        {/* Tab Content */}
        <div className="space-y-6">
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="card">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Users className="h-8 w-8 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">Total Users</h3>
                    <p className="text-2xl font-bold text-gray-900">{users.length}</p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Vote className="h-8 w-8 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">Active Elections</h3>
                    <p className="text-2xl font-bold text-gray-900">
                      {elections.filter(e => e.status === 'active').length}
                    </p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Award className="h-8 w-8 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">Total Posts</h3>
                    <p className="text-2xl font-bold text-gray-900">{posts.length}</p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <UserCheck className="h-8 w-8 text-yellow-600" />
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">Pending Users</h3>
                    <p className="text-2xl font-bold text-gray-900">
                      {users.filter(u => !u.is_verified).length}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <UsersTab
              users={users}
              onRefresh={fetchData}
              onCreateUser={() => setShowCreateUser(true)}
            />
          )}

          {activeTab === 'elections' && (
            <ElectionsTab
              elections={elections}
              onRefresh={fetchData}
              onCreateElection={() => setShowCreateElection(true)}
              onUpdateStatus={handleUpdateElectionStatus}
              onSelectElection={handleSelectElection}
            />
          )}

          {activeTab === 'candidates' && (
            <CandidatesTab
              posts={posts}
              candidates={candidates}
              selectedElection={selectedElection}
              selectedPost={selectedPost}
              onSelectPost={handleSelectPost}
              onCreatePost={() => setShowCreatePost(true)}
              onCreateCandidate={() => setShowCreateCandidate(true)}
            />
          )}

          {activeTab === 'results' && (
            <ResultsTab
              elections={elections}
            />
          )}

                     {activeTab === 'settings' && <SettingsTab />}
           {activeTab === 'history' && <HistoryTab />}
        </div>

        {/* Modals */}
        {showCreateUser && (
          <CreateUserModal
            onClose={() => setShowCreateUser(false)}
            onSubmit={handleCreateUser}
          />
        )}

        {showCreateElection && (
          <CreateElectionModal
            onClose={() => setShowCreateElection(false)}
            onSubmit={handleCreateElection}
          />
        )}

        {showCreatePost && selectedElection && (
          <CreatePostModal
            onClose={() => setShowCreatePost(false)}
            onSubmit={handleCreatePost}
            election={selectedElection}
          />
        )}

        {showCreateCandidate && selectedPost && (
          <CreateCandidateModal
            onClose={() => setShowCreateCandidate(false)}
            onSubmit={handleCreateCandidate}
            post={selectedPost}
          />
        )}


      </div>
    </div>
  );
};

export default Admin;
