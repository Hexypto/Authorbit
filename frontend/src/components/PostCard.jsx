import React, { useState } from 'react';
import { Card, CardContent, CardHeader } from './ui/card';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Heart, MessageCircle, Repeat2, Zap, MoreHorizontal, Share } from 'lucide-react';

const PostCard = ({ post, onLike, onRepost, onReply, onZap }) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isReposted, setIsReposted] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likes_count);
  const [repostCount, setRepostCount] = useState(post.reposts_count);

  const handleLike = async () => {
    await onLike(post.id);
    setIsLiked(!isLiked);
    // Note: The actual count will be updated by parent component
  };

  const handleRepost = async () => {
    await onRepost(post.id);
    setIsReposted(!isReposted);
    // Note: The actual count will be updated by parent component
  };

  const formatTime = (timestamp) => {
    const now = new Date();
    const postTime = new Date(timestamp);
    const diff = now - postTime;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(diff / (1000 * 60));
    
    if (hours > 0) return `${hours}h`;
    if (minutes > 0) return `${minutes}m`;
    return 'now';
  };

  return (
    <Card className="border-l-4 border-l-orange-500 hover:shadow-lg transition-all duration-300 bg-white/80 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="w-12 h-12 ring-2 ring-orange-200">
              <AvatarImage src={post.author.avatar} alt={post.author.displayName} />
              <AvatarFallback className="bg-gradient-to-br from-orange-400 to-amber-400 text-white">
                {post.author.displayName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-gray-900">{post.author.displayName}</h4>
                {post.author.verified && (
                  <Badge variant="secondary" className="bg-orange-100 text-orange-700 text-xs">
                    ✓
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span>@{post.author.username}</span>
                <span>·</span>
                <span>{formatTime(post.timestamp)}</span>
              </div>
              {post.author.btcBurned > 0 && (
                <Badge className="mt-1 bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs">
                  BTC Burned: {post.author.btcBurned} ₿
                </Badge>
              )}
            </div>
          </div>
          <Button variant="ghost" size="sm" className="text-gray-500 hover:text-gray-700">
            <MoreHorizontal className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <p className="text-gray-800 mb-4 leading-relaxed">{post.content}</p>
        
        {post.images && post.images.length > 0 && (
          <div className="mb-4 rounded-lg overflow-hidden">
            <img 
              src={post.images[0]} 
              alt="Post content" 
              className="w-full h-64 object-cover hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}
        
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLike}
            className={`flex items-center gap-2 hover:bg-red-50 ${
              isLiked ? 'text-red-500' : 'text-gray-500'
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            <span className="text-sm">{post.likes_count}</span>
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onReply && onReply(post.id)}
            className="flex items-center gap-2 text-gray-500 hover:bg-blue-50 hover:text-blue-500"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="text-sm">{post.replies_count}</span>
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRepost}
            className={`flex items-center gap-2 hover:bg-green-50 ${
              isReposted ? 'text-green-500' : 'text-gray-500'
            }`}
          >
            <Repeat2 className="w-4 h-4" />
            <span className="text-sm">{post.reposts_count}</span>
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onZap && onZap(post.id)}
            className="flex items-center gap-2 text-gray-500 hover:bg-yellow-50 hover:text-yellow-600"
          >
            <Zap className="w-4 h-4" />
            <span className="text-sm">{post.zap_amount}</span>
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            className="text-gray-500 hover:bg-gray-50"
          >
            <Share className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default PostCard;