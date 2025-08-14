import React from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { 
  Home, 
  Search, 
  Bell, 
  User, 
  Settings, 
  TrendingUp, 
  Flame,
  Bitcoin,
  Users
} from 'lucide-react';
import { mockUser, mockTrendingTopics } from '../data/mockData';

const Sidebar = ({ activeTab, onTabChange }) => {
  const menuItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'explore', label: 'Explore', icon: Search },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'burn', label: 'BTC Burn', icon: Flame },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="w-80 min-h-screen bg-gradient-to-b from-orange-50 to-amber-50 border-r border-orange-200 p-6 sticky top-0">
      {/* Logo */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
          Authorbit
        </h1>
        <p className="text-sm text-gray-600 mt-1">Decentralized Social Network</p>
      </div>

      {/* Navigation Menu */}
      <nav className="space-y-2 mb-8">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Button
              key={item.id}
              variant={activeTab === item.id ? "default" : "ghost"}
              className={`w-full justify-start gap-3 h-12 text-left ${
                activeTab === item.id 
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg' 
                  : 'text-gray-700 hover:bg-orange-100'
              }`}
              onClick={() => onTabChange(item.id)}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </Button>
          );
        })}
      </nav>

      {/* User Profile Card */}
      <Card className="mb-6 bg-white/80 backdrop-blur-sm border-orange-200">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <Avatar className="w-12 h-12 ring-2 ring-orange-200">
              <AvatarImage src={mockUser.avatar} alt={mockUser.displayName} />
              <AvatarFallback className="bg-gradient-to-br from-orange-400 to-amber-400 text-white">
                {mockUser.displayName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h4 className="font-semibold text-gray-900">{mockUser.displayName}</h4>
              <p className="text-sm text-gray-600">@{mockUser.username}</p>
            </div>
          </div>
          {mockUser.btcBurned > 0 && (
            <Badge className="bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs w-fit">
              <Bitcoin className="w-3 h-3 mr-1" />
              BTC Burned: {mockUser.btcBurned} ₿
            </Badge>
          )}
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex justify-between text-sm text-gray-600">
            <div className="text-center">
              <div className="font-semibold text-gray-900">{mockUser.posts}</div>
              <div>Posts</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-gray-900">{mockUser.followers}</div>
              <div>Followers</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-gray-900">{mockUser.following}</div>
              <div>Following</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Trending Topics */}
      <Card className="bg-white/80 backdrop-blur-sm border-orange-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-orange-700">
            <TrendingUp className="w-5 h-5" />
            Trending
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockTrendingTopics.map((topic, index) => (
              <div key={index} className="flex justify-between items-center hover:bg-orange-50 p-2 rounded-md cursor-pointer transition-colors">
                <div>
                  <div className="font-medium text-orange-600">{topic.tag}</div>
                  <div className="text-xs text-gray-500">{topic.posts} posts</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Sidebar;