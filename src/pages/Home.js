import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Vote as VoteIcon, Users, Shield, TrendingUp, Calendar, Clock } from 'lucide-react';
import axios from 'axios';
import LoadingSpinner from '../components/LoadingSpinner';

const Home = () => {
  const { isAuthenticated, user } = useAuth();
  const [stats, setStats] = useState(null);
  const [eligibleElections, setEligibleElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Countdown timer component
  const CountdownTimer = ({ endDate }) => {
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
      const calculateTimeLeft = () => {
        const now = new Date();
        const end = new Date(endDate);
        const difference = end - now;

        if (difference <= 0) {
          setTimeLeft('Election ended');
          return;
        }

        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        if (days > 0) {
          setTimeLeft(`${days}d ${hours}h ${minutes}m`);
        } else if (hours > 0) {
          setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
        } else if (minutes > 0) {
          setTimeLeft(`${minutes}m ${seconds}s`);
        } else {
          setTimeLeft(`${seconds}s`);
        }
      };

      calculateTimeLeft();
      const timer = setInterval(calculateTimeLeft, 1000);

      return () => clearInterval(timer);
    }, [endDate]);

    return (
      <div className="flex items-center text-sm text-gray-500">
        <Clock className="h-4 w-4 mr-2" />
        <span className={timeLeft === 'Election ended' ? 'text-red-600 font-medium' : ''}>
          {timeLeft}
        </span>
      </div>
    );
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (isAuthenticated && user?.role !== 'admin') {
          // For authenticated non-admin users, fetch eligible elections
          const [eligibleResponse, statsResponse] = await Promise.all([
            axios.get('/api/elections/eligible'),
            axios.get('/api/elections?status=active')
          ]);

          setEligibleElections(eligibleResponse.data.elections);
          setStats({
            totalElections: eligibleResponse.data.elections.length,
            activeElections: statsResponse.data.elections.length,
            eligibleElections: eligibleResponse.data.elections.length
          });
        } else if (isAuthenticated && user?.role === 'admin') {
          // For admin users, fetch general stats
          const [electionsResponse, statsResponse] = await Promise.all([
            axios.get('/api/elections?limit=3'),
            axios.get('/api/elections?status=active')
          ]);

          setStats({
            totalElections: electionsResponse.data.elections.length,
            activeElections: statsResponse.data.elections.length
          });
        } else {
          // For non-authenticated users, don't fetch any stats
          setStats(null);
          setEligibleElections([]);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    
    // Refresh data every 30 seconds to update election statuses and countdowns (only for authenticated users)
    if (isAuthenticated) {
      const interval = setInterval(() => {
        setCurrentTime(new Date());
        fetchData();
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [isAuthenticated, user]);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center py-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg text-white">
        <h1 className="text-4xl font-bold mb-4">
          Welcome to the Voting System
        </h1>
        <p className="text-xl mb-8 text-blue-100">
          A secure and transparent platform for democratic elections
        </p>
        {!isAuthenticated ? (
          <div className="space-x-4">
            <Link to="/register" className="btn-primary bg-white text-blue-600 hover:bg-gray-100">
              Get Started
            </Link>
            <Link to="/login" className="btn-secondary bg-transparent border-white text-white hover:bg-white hover:text-blue-600">
              Login
            </Link>
          </div>
        ) : (
          <div className="space-x-4">
            <Link to="/elections" className="btn-primary bg-white text-blue-600 hover:bg-gray-100">
              View Elections
            </Link>
            {user?.role === 'admin' && (
              <Link to="/admin" className="btn-secondary bg-transparent border-white text-white hover:bg-white hover:text-blue-600">
                Admin Panel
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Stats Section - Only for authenticated users */}
      {isAuthenticated && stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {user?.role !== 'admin' ? (
            // For authenticated non-admin users
            <>
              <div className="card text-center">
                <div className="flex justify-center mb-4">
                  <VoteIcon className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">{stats.eligibleElections}</h3>
                <p className="text-gray-600">Eligible Elections</p>
              </div>
              
              <div className="card text-center">
                <div className="flex justify-center mb-4">
                  <TrendingUp className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">{stats.activeElections}</h3>
                <p className="text-gray-600">Active Elections</p>
              </div>
              
              <div className="card text-center">
                <div className="flex justify-center mb-4">
                  <Shield className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Secure</h3>
                <p className="text-gray-600">Voting Process</p>
              </div>
            </>
          ) : (
            // For admin users
            <>
              <div className="card text-center">
                <div className="flex justify-center mb-4">
                  <VoteIcon className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">{stats.totalElections}</h3>
                <p className="text-gray-600">Total Elections</p>
              </div>
              
              <div className="card text-center">
                <div className="flex justify-center mb-4">
                  <TrendingUp className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">{stats.activeElections}</h3>
                <p className="text-gray-600">Active Elections</p>
              </div>
              
              <div className="card text-center">
                <div className="flex justify-center mb-4">
                  <Shield className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Secure</h3>
                <p className="text-gray-600">Voting Process</p>
              </div>
            </>
          )}
        </div>
      )}

      {/* Features Section for Non-Authenticated Users */}
      {!isAuthenticated && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card text-center">
            <div className="flex justify-center mb-4">
              <Shield className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Secure & Transparent</h3>
            <p className="text-gray-600 text-sm">
              Advanced security measures ensure your vote is protected and the process is completely transparent.
            </p>
          </div>
          
          <div className="card text-center">
            <div className="flex justify-center mb-4">
              <VoteIcon className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Easy to Use</h3>
            <p className="text-gray-600 text-sm">
              Simple and intuitive interface makes voting accessible to everyone, anywhere, anytime.
            </p>
          </div>
          
          <div className="card text-center">
            <div className="flex justify-center mb-4">
              <Users className="w-8 h-8 text-purple-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Real-time Results</h3>
            <p className="text-gray-600 text-sm">
              Get instant results and detailed analytics after elections close with full transparency.
            </p>
          </div>
        </div>
      )}

      {/* Eligible Elections Section for Authenticated Users */}
      {isAuthenticated && user?.role !== 'admin' && eligibleElections.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="text-2xl font-bold text-gray-900">Your Eligible Elections</h2>
            <p className="text-gray-600 mt-2">Click on any election below to vote directly</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {eligibleElections.map((election) => (
              <Link 
                key={election.id} 
                to={`/vote/${election.id}`}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all duration-200 hover:border-blue-300 hover:bg-blue-50"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-lg text-gray-900 line-clamp-2">
                    {election.title}
                  </h3>
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                    Active
                  </span>
                </div>
                
                {election.description && (
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                    {election.description}
                  </p>
                )}
                
                <div className="space-y-2 mb-4">
                  <CountdownTimer endDate={election.end_date} />
                  <div className="flex items-center text-sm text-gray-500">
                    <Calendar className="h-4 w-4 mr-2" />
                    <span>Ends: {new Date(election.end_date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <VoteIcon className="h-4 w-4 mr-2" />
                    <span>{election.post_count} positions</span>
                  </div>
                  {election.vote_count > 0 && (
                    <div className="flex items-center text-sm text-gray-500">
                      <Users className="h-4 w-4 mr-2" />
                      <span>{election.vote_count} votes cast</span>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                    Vote Now →
                  </span>
                  <VoteIcon className="h-4 w-4 text-blue-600" />
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link to="/elections" className="btn-secondary">
              View All Elections
            </Link>
          </div>
        </div>
      )}

      {/* No Eligible Elections Message */}
      {isAuthenticated && user?.role !== 'admin' && eligibleElections.length === 0 && (
        <div className="card text-center py-12">
          <div className="text-gray-400 mb-4">
            <VoteIcon className="h-12 w-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No Eligible Elections Available
          </h3>
          <p className="text-gray-600 mb-6">
            There are currently no active elections that you are eligible to participate in.
          </p>
          <Link to="/elections" className="btn-primary">
            View All Elections
          </Link>
        </div>
      )}

      {/* Features Section */}
      {/* <div className="card">
        <div className="card-header">
          <h2 className="text-2xl font-bold text-gray-900">Why Choose Our Voting System?</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Secure & Transparent</h3>
            <p className="text-gray-600 text-sm">
              Advanced security measures ensure your vote is protected and the process is transparent.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                              <VoteIcon className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Easy to Use</h3>
            <p className="text-gray-600 text-sm">
              Simple and intuitive interface makes voting accessible to everyone.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Real-time Results</h3>
            <p className="text-gray-600 text-sm">
              Get instant results and detailed analytics after elections close.
            </p>
          </div>
        </div>
      </div> */}
    </div>
  );
};

export default Home;
