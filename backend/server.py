from fastapi import FastAPI, APIRouter, HTTPException, status, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from typing import List, Optional
import re
from datetime import datetime

# Import models and utilities
from models.user import User, UserCreate, UserLogin, UserResponse, UserUpdate, BurnRequest, BurnTransaction
from models.post import Post, PostCreate, PostResponse, ZapRequest, TrendingTopic
from models.notification import Notification, NotificationResponse
from auth import hash_password, verify_password, create_access_token, get_current_user_id, generate_npub
from database import (
    init_db, close_db, get_user_by_id, get_user_by_email, get_user_by_username,
    create_user, update_user, get_posts, get_post_by_id, create_post, update_post,
    create_notification, get_user_notifications, get_trending_hashtags,
    users_collection, posts_collection, notifications_collection
)

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Create the main app
app = FastAPI(title="Authorbit API", description="Decentralized Social Network with Bitcoin Burning")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

def extract_hashtags(content: str) -> List[str]:
    """Extract hashtags from post content"""
    hashtag_pattern = r'#\w+'
    hashtags = re.findall(hashtag_pattern, content.lower())
    return list(set(hashtags))  # Remove duplicates

# Authentication Routes
@api_router.post("/auth/register", response_model=dict)
async def register(user_data: UserCreate):
    # Check if user already exists
    if await get_user_by_email(user_data.email):
        raise HTTPException(status_code=400, detail="Email already registered")
    
    if await get_user_by_username(user_data.username):
        raise HTTPException(status_code=400, detail="Username already taken")
    
    # Create user
    hashed_password = hash_password(user_data.password)
    npub = user_data.npub or generate_npub()
    
    user = User(
        username=user_data.username,
        display_name=user_data.display_name,
        email=user_data.email,
        npub=npub,
        avatar=user_data.avatar,
        bio=user_data.bio
    )
    
    user_dict = user.dict()
    user_dict["password"] = hashed_password
    
    await create_user(user_dict)
    
    # Create access token
    access_token = create_access_token(data={"sub": user.id})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserResponse(
            id=user.id,
            username=user.username,
            display_name=user.display_name,
            email=user.email,
            npub=user.npub,
            avatar=user.avatar,
            bio=user.bio,
            btc_burned=user.btc_burned,
            burn_transactions=user.burn_transactions,
            verified=user.verified,
            followers_count=len(user.followers),
            following_count=len(user.following),
            posts_count=0,
            created_at=user.created_at
        )
    }

@api_router.post("/auth/login", response_model=dict)
async def login(credentials: UserLogin):
    user = await get_user_by_email(credentials.email)
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token(data={"sub": user["id"]})
    
    # Count user's posts
    posts_count = await posts_collection.count_documents({"author_id": user["id"]})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserResponse(
            id=user["id"],
            username=user["username"],
            display_name=user["display_name"],
            email=user["email"],
            npub=user["npub"],
            avatar=user.get("avatar"),
            bio=user.get("bio", ""),
            btc_burned=user.get("btc_burned", 0.0),
            burn_transactions=user.get("burn_transactions", []),
            verified=user.get("verified", False),
            followers_count=len(user.get("followers", [])),
            following_count=len(user.get("following", [])),
            posts_count=posts_count,
            created_at=user["created_at"]
        )
    }

@api_router.get("/auth/me", response_model=UserResponse)
async def get_current_user(current_user_id: str = Depends(get_current_user_id)):
    user = await get_user_by_id(current_user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    posts_count = await posts_collection.count_documents({"author_id": user["id"]})
    
    return UserResponse(
        id=user["id"],
        username=user["username"],
        display_name=user["display_name"],
        email=user["email"],
        npub=user["npub"],
        avatar=user.get("avatar"),
        bio=user.get("bio", ""),
        btc_burned=user.get("btc_burned", 0.0),
        burn_transactions=user.get("burn_transactions", []),
        verified=user.get("verified", False),
        followers_count=len(user.get("followers", [])),
        following_count=len(user.get("following", [])),
        posts_count=posts_count,
        created_at=user["created_at"]
    )

# Post Routes
@api_router.get("/posts", response_model=List[PostResponse])
async def get_posts_endpoint(skip: int = 0, limit: int = 20):
    posts = await get_posts(skip, limit)
    
    post_responses = []
    for post in posts:
        # Get author data
        author = await get_user_by_id(post["author_id"])
        if author:
            author_data = {
                "id": author["id"],
                "username": author["username"],
                "displayName": author["display_name"],
                "npub": author["npub"],
                "avatar": author.get("avatar"),
                "btcBurned": author.get("btc_burned", 0.0),
                "verified": author.get("verified", False)
            }
            
            post_obj = Post(**post)
            post_response = PostResponse.from_post(post_obj, author_data)
            post_responses.append(post_response)
    
    return post_responses

@api_router.post("/posts", response_model=PostResponse)
async def create_post_endpoint(post_data: PostCreate, current_user_id: str = Depends(get_current_user_id)):
    user = await get_user_by_id(current_user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Extract hashtags
    hashtags = extract_hashtags(post_data.content)
    
    post = Post(
        author_id=current_user_id,
        content=post_data.content,
        images=post_data.images,
        hashtags=hashtags,
        reply_to=post_data.reply_to
    )
    
    await create_post(post.dict())
    
    author_data = {
        "id": user["id"],
        "username": user["username"],
        "displayName": user["display_name"],
        "npub": user["npub"],
        "avatar": user.get("avatar"),
        "btcBurned": user.get("btc_burned", 0.0),
        "verified": user.get("verified", False)
    }
    
    return PostResponse.from_post(post, author_data)

@api_router.post("/posts/{post_id}/like")
async def like_post(post_id: str, current_user_id: str = Depends(get_current_user_id)):
    post = await get_post_by_id(post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    likes = post.get("likes", [])
    
    if current_user_id in likes:
        # Unlike
        likes.remove(current_user_id)
    else:
        # Like
        likes.append(current_user_id)
        
        # Create notification if not own post
        if post["author_id"] != current_user_id:
            notification = Notification(
                user_id=post["author_id"],
                type="like",
                actor_id=current_user_id,
                post_id=post_id
            )
            await create_notification(notification.dict())
    
    await update_post(post_id, {"likes": likes, "updated_at": datetime.utcnow()})
    return {"liked": current_user_id in likes, "likes_count": len(likes)}

@api_router.post("/posts/{post_id}/repost")
async def repost(post_id: str, current_user_id: str = Depends(get_current_user_id)):
    post = await get_post_by_id(post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    reposts = post.get("reposts", [])
    
    if current_user_id in reposts:
        # Unrepost
        reposts.remove(current_user_id)
    else:
        # Repost
        reposts.append(current_user_id)
        
        # Create notification if not own post
        if post["author_id"] != current_user_id:
            notification = Notification(
                user_id=post["author_id"],
                type="repost",
                actor_id=current_user_id,
                post_id=post_id
            )
            await create_notification(notification.dict())
    
    await update_post(post_id, {"reposts": reposts, "updated_at": datetime.utcnow()})
    return {"reposted": current_user_id in reposts, "reposts_count": len(reposts)}

@api_router.post("/posts/{post_id}/zap")
async def zap_post(post_id: str, zap_data: ZapRequest, current_user_id: str = Depends(get_current_user_id)):
    post = await get_post_by_id(post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    # Add zap
    zaps = post.get("zaps", [])
    new_zap = {
        "user_id": current_user_id,
        "amount": zap_data.amount,
        "timestamp": datetime.utcnow()
    }
    zaps.append(new_zap)
    
    # Create notification if not own post
    if post["author_id"] != current_user_id:
        notification = Notification(
            user_id=post["author_id"],
            type="zap",
            actor_id=current_user_id,
            post_id=post_id,
            amount=zap_data.amount
        )
        await create_notification(notification.dict())
    
    await update_post(post_id, {"zaps": zaps, "updated_at": datetime.utcnow()})
    
    total_zap_amount = sum(zap["amount"] for zap in zaps)
    return {"zap_amount": total_zap_amount}

# User Routes
@api_router.get("/users/leaderboard", response_model=List[dict])
async def get_burn_leaderboard(limit: int = 10):
    cursor = users_collection.find({"btc_burned": {"$gt": 0}}).sort("btc_burned", -1).limit(limit)
    users = await cursor.to_list(length=limit)
    
    leaderboard = []
    for user in users:
        leaderboard.append({
            "id": user["id"],
            "username": user["username"],
            "displayName": user["display_name"],
            "avatar": user.get("avatar"),
            "btcBurned": user["btc_burned"],
            "verified": user.get("verified", False)
        })
    
    return leaderboard

@api_router.post("/users/burn")
async def record_burn(burn_data: BurnRequest, current_user_id: str = Depends(get_current_user_id)):
    user = await get_user_by_id(current_user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Create burn transaction record
    burn_transaction = BurnTransaction(
        amount=burn_data.amount,
        tx_hash=burn_data.tx_hash,
        verified=bool(burn_data.tx_hash)  # Auto-verify if tx_hash provided
    )
    
    # Update user's burn data
    burn_transactions = user.get("burn_transactions", [])
    burn_transactions.append(burn_transaction.dict())
    
    new_total = user.get("btc_burned", 0.0) + burn_data.amount
    
    await update_user(current_user_id, {
        "btc_burned": new_total,
        "burn_transactions": burn_transactions,
        "updated_at": datetime.utcnow()
    })
    
    return {"success": True, "total_burned": new_total}

@api_router.get("/users/{username}", response_model=UserResponse)
async def get_user_profile(username: str):
    user = await get_user_by_username(username)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    posts_count = await posts_collection.count_documents({"author_id": user["id"]})
    
    return UserResponse(
        id=user["id"],
        username=user["username"],
        display_name=user["display_name"],
        email=user["email"],
        npub=user["npub"],
        avatar=user.get("avatar"),
        bio=user.get("bio", ""),
        btc_burned=user.get("btc_burned", 0.0),
        burn_transactions=user.get("burn_transactions", []),
        verified=user.get("verified", False),
        followers_count=len(user.get("followers", [])),
        following_count=len(user.get("following", [])),
        posts_count=posts_count,
        created_at=user["created_at"]
    )

# Notification Routes
@api_router.get("/notifications", response_model=List[NotificationResponse])
async def get_notifications(current_user_id: str = Depends(get_current_user_id), skip: int = 0, limit: int = 20):
    notifications = await get_user_notifications(current_user_id, skip, limit)
    
    notification_responses = []
    for notif in notifications:
        # Get actor data
        actor = await get_user_by_id(notif["actor_id"])
        if actor:
            actor_data = {
                "id": actor["id"],
                "username": actor["username"],
                "displayName": actor["display_name"],
                "avatar": actor.get("avatar"),
                "verified": actor.get("verified", False)
            }
            
            # Get post data if applicable
            post_data = None
            if notif.get("post_id"):
                post = await get_post_by_id(notif["post_id"])
                if post:
                    post_data = {"id": post["id"], "content": post["content"]}
            
            notification_obj = Notification(**notif)
            notification_response = NotificationResponse.from_notification(notification_obj, actor_data, post_data)
            notification_responses.append(notification_response)
    
    return notification_responses

# Trending Routes
@api_router.get("/trending/topics", response_model=List[TrendingTopic])
async def get_trending_topics(limit: int = 10):
    trending = await get_trending_hashtags(limit)
    return [TrendingTopic(**topic) for topic in trending]

# Health check
@api_router.get("/")
async def root():
    return {"message": "Authorbit API is running"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup():
    await init_db()
    logger.info("Database initialized")

@app.on_event("shutdown")
async def shutdown():
    await close_db()
    logger.info("Database connection closed")
