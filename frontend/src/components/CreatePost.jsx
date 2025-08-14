import React, { useState } from 'react';
import { Card, CardContent, CardHeader } from './ui/card';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { ImageIcon, Smile, MapPin, Calendar, Zap } from 'lucide-react';
import { mockUser } from '../data/mockData';

const CreatePost = ({ onPost }) => {
  const [content, setContent] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  const handlePost = async () => {
    if (!content.trim()) return;
    
    setIsPosting(true);
    
    // Simulate posting delay
    setTimeout(() => {
      const newPost = {
        id: Date.now().toString(),
        author: mockUser,
        content: content,
        timestamp: new Date(),
        likes: 0,
        reposts: 0,
        replies: 0,
        zapAmount: 0,
        images: []
      };
      
      onPost && onPost(newPost);
      setContent('');
      setIsPosting(false);
    }, 1000);
  };

  const isDisabled = !content.trim() || isPosting;

  return (
    <Card className="border-l-4 border-l-orange-500 bg-white/80 backdrop-blur-sm">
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
      </CardHeader>
      
      <CardContent>
        <Textarea
          placeholder="What's happening on the decentralized web?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="border-0 resize-none text-lg placeholder:text-gray-400 focus-visible:ring-0 focus-visible:ring-offset-0 mb-4"
          rows={3}
        />
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" className="text-orange-500 hover:bg-orange-50">
              <ImageIcon className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" className="text-orange-500 hover:bg-orange-50">
              <Smile className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" className="text-orange-500 hover:bg-orange-50">
              <MapPin className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" className="text-orange-500 hover:bg-orange-50">
              <Calendar className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="flex items-center gap-3">
            <span className={`text-sm ${content.length > 280 ? 'text-red-500' : 'text-gray-500'}`}>
              {280 - content.length}
            </span>
            <Button
              onClick={handlePost}
              disabled={isDisabled}
              className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-6"
            >
              {isPosting ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Posting...
                </div>
              ) : (
                'Post'
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CreatePost;