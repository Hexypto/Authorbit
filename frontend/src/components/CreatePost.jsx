import React, { useState } from 'react';
import { Card, CardContent, CardHeader } from './ui/card';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { ImageIcon, Smile, MapPin, Calendar } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const CreatePost = ({ onPost }) => {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  const handlePost = async () => {
    if (!content.trim()) return;
    
    setIsPosting(true);
    
    try {
      await onPost(content.trim());
      setContent('');
    } catch (error) {
      console.error('Failed to create post:', error);
    } finally {
      setIsPosting(false);
    }
  };

  const isDisabled = !content.trim() || isPosting;

  if (!user) return null;

  return (
    <Card className="border-l-4 border-l-orange-500 bg-white/80 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <Avatar className="w-12 h-12 ring-2 ring-orange-200">
            <AvatarImage src={user.avatar} alt={user.display_name} />
            <AvatarFallback className="bg-gradient-to-br from-orange-400 to-amber-400 text-white">
              {user.display_name.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <h4 className="font-semibold text-gray-900">{user.display_name}</h4>
            <p className="text-sm text-gray-600">@{user.username}</p>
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