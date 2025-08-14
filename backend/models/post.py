from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import uuid

class Zap(BaseModel):
    user_id: str
    amount: int  # in sats
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class Post(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    author_id: str
    content: str
    images: List[str] = []
    hashtags: List[str] = []
    likes: List[str] = []  # user IDs
    reposts: List[str] = []  # user IDs
    replies: List[str] = []  # post IDs
    zaps: List[Zap] = []
    reply_to: Optional[str] = None  # post ID if this is a reply
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class PostCreate(BaseModel):
    content: str
    images: List[str] = []
    reply_to: Optional[str] = None

class PostResponse(BaseModel):
    id: str
    author: dict  # Will be populated with user data
    content: str
    images: List[str]
    hashtags: List[str]
    likes_count: int
    reposts_count: int
    replies_count: int
    zap_amount: int  # Total zap amount
    reply_to: Optional[str]
    created_at: datetime
    timestamp: datetime  # For frontend compatibility
    
    @classmethod
    def from_post(cls, post: Post, author: dict):
        return cls(
            id=post.id,
            author=author,
            content=post.content,
            images=post.images,
            hashtags=post.hashtags,
            likes_count=len(post.likes),
            reposts_count=len(post.reposts),
            replies_count=len(post.replies),
            zap_amount=sum(zap.amount for zap in post.zaps),
            reply_to=post.reply_to,
            created_at=post.created_at,
            timestamp=post.created_at
        )

class ZapRequest(BaseModel):
    amount: int  # in sats

class TrendingTopic(BaseModel):
    tag: str
    posts: int