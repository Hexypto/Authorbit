// Mock data for Authorbit app

export const mockPosts = [
  {
    id: '1',
    author: {
      id: 'user1',
      username: 'bitcoinmaxi',
      displayName: 'Bitcoin Maximalist',
      npub: 'npub1bitcoinmaxi123456789',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      btcBurned: 0.001,
      verified: true
    },
    content: 'Just burned some sats to support the network! Every sat burned makes Bitcoin more scarce. #BurnToBuild',
    timestamp: new Date('2025-01-15T10:30:00Z'),
    likes: 42,
    reposts: 15,
    replies: 8,
    zapAmount: 1000,
    images: []
  },
  {
    id: '2',
    author: {
      id: 'user2',
      username: 'nostrbuilder',
      displayName: 'Nostr Builder',
      npub: 'npub1nostrbuilder987654321',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
      btcBurned: 0.005,
      verified: false
    },
    content: 'Building the future of decentralized social media on Nostr. Who else is excited about the possibilities? 🚀',
    timestamp: new Date('2025-01-15T09:15:00Z'),
    likes: 28,
    reposts: 12,
    replies: 5,
    zapAmount: 750,
    images: ['https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=500&h=300&fit=crop']
  },
  {
    id: '3',
    author: {
      id: 'user3',
      username: 'stackingsats',
      displayName: 'Stacking Sats',
      npub: 'npub1stackingsats456789123',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
      btcBurned: 0.0025,
      verified: true
    },
    content: 'The beauty of Bitcoin is in its simplicity and security. Every transaction is a vote for a decentralized future.',
    timestamp: new Date('2025-01-15T08:45:00Z'),
    likes: 67,
    reposts: 23,
    replies: 14,
    zapAmount: 2100,
    images: []
  },
  {
    id: '4',
    author: {
      id: 'user4',
      username: 'freedomtech',
      displayName: 'Freedom Tech',
      npub: 'npub1freedomtech123456789',
      avatar: 'https://images.unsplash.com/photo-1463453091185-61582044d556?w=150&h=150&fit=crop&crop=face',
      btcBurned: 0.01,
      verified: true
    },
    content: 'Burned 0.01 BTC today! Contributing to Bitcoin scarcity while supporting decentralized infrastructure. This is the way.',
    timestamp: new Date('2025-01-15T07:20:00Z'),
    likes: 89,
    reposts: 34,
    replies: 21,
    zapAmount: 5000,
    images: []
  },
  {
    id: '5',
    author: {
      id: 'user5',
      username: 'cryptodev',
      displayName: 'Crypto Developer',
      npub: 'npub1cryptodev987654321',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=face',
      btcBurned: 0,
      verified: false
    },
    content: 'Working on a new Lightning Network implementation. The future of micropayments is here!',
    timestamp: new Date('2025-01-15T06:10:00Z'),
    likes: 33,
    reposts: 9,
    replies: 7,
    zapAmount: 420,
    images: ['https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=500&h=300&fit=crop']
  }
];

export const mockUser = {
  id: 'currentUser',
  username: 'authorbit_user',
  displayName: 'Authorbit User',
  npub: 'npub1authorbituser123456789',
  avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=150&h=150&fit=crop&crop=face',
  btcBurned: 0.0033,
  verified: false,
  bio: 'Building on Bitcoin. Supporting decentralization.',
  followers: 1250,
  following: 890,
  posts: 156
};

export const mockNotifications = [
  {
    id: 'notif1',
    type: 'like',
    user: mockPosts[0].author,
    post: mockPosts[1],
    timestamp: new Date('2025-01-15T11:00:00Z'),
    read: false
  },
  {
    id: 'notif2',
    type: 'repost',
    user: mockPosts[2].author,
    post: mockPosts[0],
    timestamp: new Date('2025-01-15T10:45:00Z'),
    read: false
  },
  {
    id: 'notif3',
    type: 'zap',
    user: mockPosts[3].author,
    amount: 1000,
    post: mockPosts[1],
    timestamp: new Date('2025-01-15T10:30:00Z'),
    read: true
  }
];

export const mockTrendingTopics = [
  { tag: '#BurnToBuild', posts: 1250 },
  { tag: '#BitcoinScarcity', posts: 890 },
  { tag: '#NostrProtocol', posts: 567 },
  { tag: '#DecentralizedSocial', posts: 432 },
  { tag: '#LightningNetwork', posts: 321 }
];