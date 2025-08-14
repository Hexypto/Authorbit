import React, { useState, useEffect } from 'react';
import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import PostCard from './components/PostCard';
import CreatePost from './components/CreatePost';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Badge } from './components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './components/ui/avatar';
import { Textarea } from './components/ui/textarea';
import { 
  Bell, 
  Search, 
  TrendingUp, 
  Users, 
  Flame,
  Bitcoin,
  Send,
  Copy,
  ExternalLink 
} from 'lucide-react';
import { mockPosts, mockUser, mockNotifications, mockTrendingTopics } from './data/mockData';
import { useToast } from './hooks/use-toast';
import { Toaster } from './components/ui/sonner';

const Home = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [posts, setPosts] = useState(mockPosts);
  const [searchQuery, setSearchQuery] = useState('');
  const [burnAmount, setBurnAmount] = useState('');
  const { toast } = useToast();

  const handleCreatePost = (newPost) => {
    setPosts([newPost, ...posts]);
    toast({
      title: "Post created!",
      description: "Your post has been published to the network.",
    });
  };

  const handleBurnBitcoin = () => {
    if (!burnAmount || parseFloat(burnAmount) <= 0) {
      toast({
        title: "Invalid amount",
        description: "Please enter a valid Bitcoin amount to burn.",
        variant: "destructive"
      });
      return;
    }

    // Mock burn transaction
    toast({
      title: "Bitcoin Burn Initiated!",
      description: `Burning ${burnAmount} BTC to address: 1BitcoinEaterAddressDontSendf59kuE`,
    });
    
    setBurnAmount('');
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
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onLike={(id) => console.log('Liked post:', id)}
                onRepost={(id) => console.log('Reposted:', id)}
                onReply={(id) => console.log('Reply to:', id)}
                onZap={(id) => console.log('Zapped:', id)}
              />
            ))}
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
              <PostCard key={post.id} post={post} />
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
                {mockNotifications.map((notif) => (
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
                        <p className="text-xs text-gray-500">{notif.timestamp.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                ))}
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
                    Initiate Bitcoin Burn
                  </Button>
                </div>

                <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <h4 className="font-semibold text-amber-800 mb-2">How it works:</h4>
                  <ol className="text-sm text-amber-700 space-y-1 list-decimal list-inside">
                    <li>Send Bitcoin to the burn address above</li>
                    <li>The transaction is verified on the Bitcoin blockchain</li>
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
                  {posts
                    .filter(post => post.author.btcBurned > 0)
                    .sort((a, b) => b.author.btcBurned - a.author.btcBurned)
                    .slice(0, 5)
                    .map((post, index) => (
                      <div key={post.author.id} className="flex items-center gap-3 p-3 bg-gradient-to-r from-orange-50 to-amber-50 rounded-lg">
                        <div className="text-2xl font-bold text-orange-600">#{index + 1}</div>
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={post.author.avatar} />
                          <AvatarFallback>{post.author.displayName.slice(0, 2)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="font-semibold">{post.author.displayName}</div>
                          <div className="text-sm text-gray-600">@{post.author.username}</div>
                        </div>
                        <Badge className="bg-gradient-to-r from-orange-500 to-amber-500 text-white">
                          {post.author.btcBurned} ₿ burned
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
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
        <main className="flex-1 p-6 max-w-2xl">
          {renderContent()}
        </main>
      </div>
      <Toaster />
    </div>
  );
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;