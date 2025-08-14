# Authorbit Backend Implementation Contracts

## API Contracts

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile

### Posts
- `GET /api/posts` - Get all posts (with pagination)
- `POST /api/posts` - Create new post
- `GET /api/posts/:id` - Get single post
- `DELETE /api/posts/:id` - Delete post
- `POST /api/posts/:id/like` - Like/unlike post
- `POST /api/posts/:id/repost` - Repost
- `POST /api/posts/:id/reply` - Reply to post
- `POST /api/posts/:id/zap` - Zap post with sats

### Users
- `GET /api/users/:username` - Get user profile
- `PUT /api/users/:id/burn` - Record Bitcoin burn transaction
- `GET /api/users/leaderboard` - Get top Bitcoin burners

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark notification as read

### Trending
- `GET /api/trending/topics` - Get trending hashtags

## Data Models

### User Model
```javascript
{
  _id: ObjectId,
  username: String (unique),
  displayName: String,
  email: String (unique),
  npub: String (unique), // Nostr public key
  avatar: String (URL),
  bio: String,
  btcBurned: Number (total burned),
  burnTransactions: [{ // Array of burn records
    amount: Number,
    txHash: String,
    timestamp: Date,
    verified: Boolean
  }],
  verified: Boolean,
  followers: [ObjectId], // Array of user IDs
  following: [ObjectId], // Array of user IDs
  createdAt: Date,
  updatedAt: Date
}
```

### Post Model
```javascript
{
  _id: ObjectId,
  author: ObjectId (ref: User),
  content: String,
  images: [String], // Array of image URLs
  hashtags: [String], // Extracted hashtags
  likes: [ObjectId], // Array of user IDs who liked
  reposts: [ObjectId], // Array of user IDs who reposted
  replies: [ObjectId], // Array of reply post IDs
  zaps: [{ // Array of zap records
    user: ObjectId (ref: User),
    amount: Number,
    timestamp: Date
  }],
  replyTo: ObjectId (ref: Post), // If this is a reply
  createdAt: Date,
  updatedAt: Date
}
```

### Notification Model
```javascript
{
  _id: ObjectId,
  user: ObjectId (ref: User), // Recipient
  type: String, // 'like', 'repost', 'reply', 'zap', 'follow'
  actor: ObjectId (ref: User), // User who performed the action
  post: ObjectId (ref: Post), // Related post (if applicable)
  amount: Number, // For zap notifications
  read: Boolean,
  createdAt: Date
}
```

## Mock Data to Replace

### From mockData.js:
1. **mockPosts** → Replace with database queries to Posts collection
2. **mockUser** → Replace with authenticated user data
3. **mockNotifications** → Replace with user's notifications from database
4. **mockTrendingTopics** → Replace with aggregated hashtag data

## Backend Implementation Plan

### 1. Database Setup
- Configure MongoDB collections for Users, Posts, Notifications
- Create indexes for performance (username, hashtags, timestamps)
- Set up data validation schemas

### 2. Core APIs
- User authentication with JWT tokens
- CRUD operations for posts with proper authorization
- Bitcoin burn tracking system with transaction verification
- Real-time notifications system
- Trending topics calculation via aggregation

### 3. Special Features
- **Bitcoin Burn Verification**: Validate burn transactions against Bitcoin blockchain
- **Zap System**: Lightning Network integration for microtransactions
- **Hashtag Tracking**: Extract and index hashtags for trending calculation
- **Feed Algorithm**: Sort posts by engagement and recency

## Frontend Integration Changes

### Files to Update:
1. **App.js** - Replace mock data imports with API calls
2. **PostCard.jsx** - Connect like/repost/zap actions to backend
3. **CreatePost.jsx** - Send new posts to backend API
4. **Sidebar.jsx** - Fetch real user data and trending topics

### API Integration Pattern:
```javascript
// Replace mock data fetching
const [posts, setPosts] = useState([]);

useEffect(() => {
  fetchPosts();
}, []);

const fetchPosts = async () => {
  try {
    const response = await axios.get(`${API}/posts`);
    setPosts(response.data.posts);
  } catch (error) {
    console.error('Failed to fetch posts:', error);
  }
};
```

### Authentication Flow:
- Add login/register modals
- Store JWT token in localStorage
- Add authentication context provider
- Protect routes that require authentication

## Bitcoin Burn System Backend Logic

### Burn Transaction Flow:
1. User submits burn amount through frontend
2. Backend generates unique burn tracking ID
3. User sends Bitcoin to burn address with tracking ID in memo
4. Backend monitors Bitcoin network for transaction
5. Once confirmed, update user's btcBurned amount
6. Display updated badge on user profile

### API Endpoints for Burn System:
- `POST /api/burn/initiate` - Start burn process
- `GET /api/burn/status/:trackingId` - Check burn status
- `POST /api/burn/verify/:txHash` - Manually verify burn transaction

This contract ensures seamless transition from mock data to fully functional backend while maintaining all existing UI functionality.