from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
from datetime import datetime
import uuid

class BurnTransaction(BaseModel):
    amount: float
    tx_hash: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    verified: bool = False

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    display_name: str
    email: EmailStr
    npub: str
    avatar: Optional[str] = None
    bio: Optional[str] = ""
    btc_burned: float = 0.0
    burn_transactions: List[BurnTransaction] = []
    verified: bool = False
    followers: List[str] = []
    following: List[str] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class UserCreate(BaseModel):
    username: str
    display_name: str
    email: EmailStr
    password: str
    npub: Optional[str] = None
    avatar: Optional[str] = None
    bio: Optional[str] = ""

class UserUpdate(BaseModel):
    display_name: Optional[str] = None
    avatar: Optional[str] = None
    bio: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    username: str
    display_name: str
    email: str
    npub: str
    avatar: Optional[str]
    bio: str
    btc_burned: float
    burn_transactions: List[BurnTransaction]
    verified: bool
    followers_count: int
    following_count: int
    posts_count: int
    created_at: datetime

class BurnRequest(BaseModel):
    amount: float
    tx_hash: Optional[str] = None