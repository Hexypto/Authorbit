import React, { useState, useEffect } from 'react';
import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Sidebar from './components/Sidebar';
import PostCard from './components/PostCard';
import CreatePost from './components/CreatePost';
import LoginModal from './components/LoginModal';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Badge } from './components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './components/ui/avatar';
import { 
  Bell, 
  Search, 
  TrendingUp, 
  Users, 
  Flame,
  Bitcoin,
  Copy,
  LogIn
} from 'lucide-react';
import { useToast } from './hooks/use-toast';
import { Toaster } from './components/ui/sonner';
import api from './services/api';

const AuthenticatedApp = () => {
  const { user, logout, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState('home');
  const [posts, setPosts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [trendingTopics, setTrendingTopics] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [burnAmount, setBurnAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Fetch data on component mount and when user changes
  useEffect(() => {
    if (user) {
      fetchPosts();
      fetchTrendingTopics();
      fetchLeaderboard();
      if (activeTab === 'notifications') {
        fetchNotifications();
      }
    }
  }, [user, activeTab]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const postsData = await api.posts.getPosts();
      setPosts(postsData);
    } catch (error) {
      console.error('Failed to fetch posts:', error);
      toast({
        title: "Error",
        description: "Failed to load posts",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const notifData = await api.notifications.getNotifications();
      setNotifications(notifData);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  };

  const fetchTrendingTopics = async () => {
    try {
      const trendingData = await api.trending.getTrendingTopics();
      setTrendingTopics(trendingData);
    } catch (error) {
      console.error('Failed to fetch trending topics:', error);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const leaderboardData = await api.users.getLeaderboard();
      setLeaderboard(leaderboardData);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    }
  };

  const handleCreatePost = async (content, images = []) => {
    try {
      const newPost = await api.posts.createPost({ content, images });
      setPosts([newPost, ...posts]);
      toast({
        title: "Post created!",
        description: "Your post has been published to the network.",
      });
    } catch (error) {
      console.error('Failed to create post:', error);
      toast({
        title: "Error",
        description: "Failed to create post",
        variant: "destructive"
      });
    }
  };

  const handleLikePost = async (postId) => {
    try {
      const result = await api.posts.likePost(postId);
      // Update local state
      setPosts(posts.map(post => 
        post.id === postId 
          ? { ...post, likes_count: result.likes_count }
          : post
      ));
    } catch (error) {
      console.error('Failed to like post:', error);
    }
  };

  const handleRepost = async (postId) => {
    try {
      const result = await api.posts.repost(postId);
      setPosts(posts.map(post => 
        post.id === postId 
          ? { ...post, reposts_count: result.reposts_count }
          : post
      ));
    } catch (error) {
      console.error('Failed to repost:', error);
    }
  };

  const handleZap = async (postId) => {
    try {
      const amount = 100; // Default zap amount
      const result = await api.posts.zapPost(postId, amount);
      setPosts(posts.map(post => 
        post.id === postId 
          ? { ...post, zap_amount: result.zap_amount }
          : post
      ));
      toast({
        title: "Zapped!",
        description: `Sent ${amount} sats`,
      });
    } catch (error) {
      console.error('Failed to zap post:', error);
    }
  };

  const handleBurnBitcoin = async () => {
    if (!burnAmount || parseFloat(burnAmount) <= 0) {
      toast({
        title: "Invalid amount",
        description: "Please enter a valid Bitcoin amount to burn.",
        variant: "destructive"
      });
      return;
    }

    try {
      await api.users.recordBurn(parseFloat(burnAmount));
      await refreshUser();
      await fetchLeaderboard();
      
      toast({
        title: "Bitcoin Burn Recorded!",
        description: `Burned ${burnAmount} BTC. Your profile has been updated.`,
      });
      
      setBurnAmount('');
    } catch (error) {
      console.error('Failed to record burn:', error);
      toast({
        title: "Error",
        description: "Failed to record Bitcoin burn",
        variant: "destructive"
      });
    }
  };

  const burnAddress = "1BitcoinEaterAddressDontSendf59kuE";

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Address copied to clipboard.",
    });
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <div className="space-y-6">
            <CreatePost onPost={handleCreatePost} />
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading posts...</p>
              </div>
            ) : (
              posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onLike={handleLikePost}
                  onRepost={handleRepost}
                  onReply={(id) => console.log('Reply to:', id)}
                  onZap={handleZap}
                />
              ))
            )}
          </div>
        );

      case 'explore':
        return (
          <div className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="w-5 h-5" />
                  Explore Authorbit
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  placeholder="Search posts, users, topics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="mb-4"
                />
                <div className="grid grid-cols-2 gap-4">
                  <Card className="border-orange-200">
                    <CardContent className="p-4 text-center">
                      <TrendingUp className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                      <h3 className="font-semibold">Trending Topics</h3>
                      <p className="text-sm text-gray-600">Discover what's popular</p>
                    </CardContent>
                  </Card>
                  <Card className="border-orange-200">
                    <CardContent className="p-4 text-center">
                      <Users className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                      <h3 className="font-semibold">Suggested Users</h3>
                      <p className="text-sm text-gray-600">Find new connections</p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
            
            {posts.filter(post => 
              post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
              post.author.displayName.toLowerCase().includes(searchQuery.toLowerCase())
            ).map((post) => (
              <PostCard key={post.id} post={post} onLike={handleLikePost} onRepost={handleRepost} onZap={handleZap} />
            ))}
          </div>
        );

      case 'notifications':
        return (
          <div className="space-y-4">
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Notifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                {notifications.length === 0 ? (
                  <p className="text-center text-gray-500 py-4">No notifications yet</p>
                ) : (
                  notifications.map((notif) => (
                    <div key={notif.id} className={`p-4 border-b border-gray-100 last:border-b-0 ${!notif.read ? 'bg-orange-50' : ''}`}>
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={notif.user.avatar} />
                          <AvatarFallback>{notif.user.displayName.slice(0, 2)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <p className="text-sm">
                            <span className="font-semibold">{notif.user.displayName}</span>
                            {notif.type === 'like' && ' liked your post'}
                            {notif.type === 'repost' && ' reposted your post'}
                            {notif.type === 'zap' && ` zapped you ${notif.amount} sats`}
                          </p>
                          <p className="text-xs text-gray-500">{new Date(notif.timestamp).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        );

      case 'burn':
        return (
          <div className="space-y-6">
            <Card className="bg-gradient-to-br from-orange-100 to-amber-100 border-orange-300">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-700">
                  <Flame className="w-6 h-6" />
                  Bitcoin Burn Center
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-6">
                  Contribute to Bitcoin's scarcity by burning coins permanently. Burned Bitcoin is sent to a provably unspendable address, 
                  reducing the total supply forever and earning you a permanent badge on your profile.
                </p>
                
                <div className="bg-white p-4 rounded-lg border border-orange-200 mb-6">
                  <h3 className="font-semibold text-gray-900 mb-2">Official Bitcoin Burn Address:</h3>
                  <div className="flex items-center gap-2 bg-gray-50 p-3 rounded border">
                    <code className="flex-1 text-sm font-mono break-all">{burnAddress}</code>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => copyToClipboard(burnAddress)}
                      className="text-orange-600 hover:bg-orange-50"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-gray-600 mt-2">
                    ⚠️ Funds sent to this address are permanently destroyed and cannot be recovered.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Amount to Burn (BTC)
                    </label>
                    <Input
                      type="number"
                      step="0.00000001"
                      min="0"
                      placeholder="0.00000000"
                      value={burnAmount}
                      onChange={(e) => setBurnAmount(e.target.value)}
                      className="border-orange-200 focus:border-orange-400"
                    />
                  </div>
                  
                  <Button 
                    onClick={handleBurnBitcoin}
                    className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white"
                  >
                    <Flame className="w-4 h-4 mr-2" />
                    Record Bitcoin Burn
                  </Button>
                </div>

                <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <h4 className="font-semibold text-amber-800 mb-2">How it works:</h4>
                  <ol className="text-sm text-amber-700 space-y-1 list-decimal list-inside">
                    <li>Send Bitcoin to the burn address above</li>
                    <li>Record the burn amount here (with optional tx hash)</li>
                    <li>Your profile receives a permanent "BTC Burned" badge</li>
                    <li>The burned amount is displayed publicly on your profile</li>
                    <li>You contribute to Bitcoin's deflationary nature</li>
                  </ol>
                </div>
              </CardContent>
            </Card>

            {/* Leaderboard */}
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bitcoin className="w-5 h-5 text-orange-500" />
                  Top Bitcoin Burners
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {leaderboard.map((user, index) => (
                    <div key={user.id} className="flex items-center gap-3 p-3 bg-gradient-to-r from-orange-50 to-amber-50 rounded-lg">
                      <div className="text-2xl font-bold text-orange-600">#{index + 1}</div>
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback>{user.displayName.slice(0, 2)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="font-semibold">{user.displayName}</div>
                        <div className="text-sm text-gray-600">@{user.username}</div>
                      </div>
                      <Badge className="bg-gradient-to-r from-orange-500 to-amber-500 text-white">
                        {user.btcBurned} ₿ burned
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Coming Soon</h2>
            <p className="text-gray-600">This feature is under development.</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <div className="flex">
        <Sidebar 
          activeTab={activeTab} 
          onTabChange={setActiveTab} 
          user={user}
          trendingTopics={trendingTopics}
          onLogout={logout}
        />
        <main className="flex-1 p-6 max-w-2xl">
          {renderContent()}
        </main>
      </div>
      <Toaster />
    </div>
  );
};

const UnauthenticatedApp = () => {
  const [showLogin, setShowLogin] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent mb-4">
          Authorbit
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Decentralized Social Network with Bitcoin Burning
        </p>
        <Button 
          onClick={() => setShowLogin(true)}
          className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-8 py-3 text-lg"
        >
          <LogIn className="w-5 h-5 mr-2" />
          Get Started
        </Button>
      </div>
      
      <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
    </div>
  );
};

const AppContent = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return user ? <AuthenticatedApp /> : <UnauthenticatedApp />;
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<AppContent />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;