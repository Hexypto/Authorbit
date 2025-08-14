from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
import uuid

class Notification(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str  # Recipient
    type: str  # 'like', 'repost', 'reply', 'zap', 'follow'
    actor_id: str  # User who performed the action
    post_id: Optional[str] = None  # Related post (if applicable)
    amount: Optional[int] = None  # For zap notifications
    read: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

class NotificationResponse(BaseModel):
    id: str
    type: str
    user: dict  # Actor user data
    post: Optional[dict] = None  # Post data if applicable
    amount: Optional[int] = None
    timestamp: datetime
    read: bool
    
    @classmethod
    def from_notification(cls, notification: Notification, actor: dict, post: Optional[dict] = None):
        return cls(
            id=notification.id,
            type=notification.type,
            user=actor,
            post=post,
            amount=notification.amount,
            timestamp=notification.created_at,
            read=notification.read
        )