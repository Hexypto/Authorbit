import os
from motor.motor_asyncio import AsyncIOMotorClient
from typing import Optional
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'authorbit')]

# Collections
users_collection = db.users
posts_collection = db.posts
notifications_collection = db.notifications

async def init_db():
    """Initialize database with indexes"""
    # Create indexes for better performance
    await users_collection.create_index("username", unique=True)
    await users_collection.create_index("email", unique=True)
    await users_collection.create_index("npub", unique=True)
    
    await posts_collection.create_index("author_id")
    await posts_collection.create_index("created_at", direction=-1)
    await posts_collection.create_index("hashtags")
    
    await notifications_collection.create_index("user_id")
    await notifications_collection.create_index("created_at", direction=-1)

async def close_db():
    """Close database connection"""
    client.close()

# Helper functions
async def get_user_by_id(user_id: str) -> Optional[dict]:
    """Get user by ID"""
    return await users_collection.find_one({"id": user_id})

async def get_user_by_username(username: str) -> Optional[dict]:
    """Get user by username"""
    return await users_collection.find_one({"username": username})

async def get_user_by_email(email: str) -> Optional[dict]:
    """Get user by email"""
    return await users_collection.find_one({"email": email})

async def create_user(user_data: dict) -> dict:
    """Create new user"""
    result = await users_collection.insert_one(user_data)
    user_data["_id"] = result.inserted_id
    return user_data

async def update_user(user_id: str, update_data: dict) -> bool:
    """Update user data"""
    result = await users_collection.update_one(
        {"id": user_id}, 
        {"$set": update_data}
    )
    return result.modified_count > 0

async def get_posts(skip: int = 0, limit: int = 20) -> list:
    """Get posts with pagination"""
    cursor = posts_collection.find().sort("created_at", -1).skip(skip).limit(limit)
    return await cursor.to_list(length=limit)

async def get_post_by_id(post_id: str) -> Optional[dict]:
    """Get post by ID"""
    return await posts_collection.find_one({"id": post_id})

async def create_post(post_data: dict) -> dict:
    """Create new post"""
    result = await posts_collection.insert_one(post_data)
    post_data["_id"] = result.inserted_id
    return post_data

async def update_post(post_id: str, update_data: dict) -> bool:
    """Update post data"""
    result = await posts_collection.update_one(
        {"id": post_id}, 
        {"$set": update_data}
    )
    return result.modified_count > 0

async def create_notification(notification_data: dict) -> dict:
    """Create new notification"""
    result = await notifications_collection.insert_one(notification_data)
    notification_data["_id"] = result.inserted_id
    return notification_data

async def get_user_notifications(user_id: str, skip: int = 0, limit: int = 20) -> list:
    """Get user notifications"""
    cursor = notifications_collection.find({"user_id": user_id}).sort("created_at", -1).skip(skip).limit(limit)
    return await cursor.to_list(length=limit)

async def get_trending_hashtags(limit: int = 10) -> list:
    """Get trending hashtags using aggregation"""
    pipeline = [
        {"$unwind": "$hashtags"},
        {"$group": {"_id": "$hashtags", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": limit},
        {"$project": {"tag": "$_id", "posts": "$count", "_id": 0}}
    ]
    cursor = posts_collection.aggregate(pipeline)
    return await cursor.to_list(length=limit)