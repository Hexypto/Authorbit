#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for Authorbit
Tests all high-priority backend functionality including authentication, posts, and Bitcoin burning
"""

import requests
import json
import time
from datetime import datetime
import uuid

# Configuration
BASE_URL = "https://primal-clone.preview.emergentagent.com/api"
HEADERS = {"Content-Type": "application/json"}

class AuthorbitAPITester:
    def __init__(self):
        self.base_url = BASE_URL
        self.headers = HEADERS.copy()
        self.auth_token = None
        self.test_user_id = None
        self.test_post_id = None
        self.results = {
            "authentication": {},
            "posts": {},
            "bitcoin_burning": {},
            "notifications": {},
            "trending": {}
        }
        
    def log_result(self, category, test_name, success, message, response_data=None):
        """Log test results"""
        self.results[category][test_name] = {
            "success": success,
            "message": message,
            "timestamp": datetime.now().isoformat(),
            "response_data": response_data
        }
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {category.upper()}: {test_name} - {message}")
        
    def set_auth_header(self, token):
        """Set authorization header for authenticated requests"""
        self.auth_token = token
        self.headers["Authorization"] = f"Bearer {token}"
        
    def test_health_check(self):
        """Test basic API health"""
        try:
            response = requests.get(f"{self.base_url}/", timeout=10)
            if response.status_code == 200:
                self.log_result("authentication", "health_check", True, "API is accessible")
                return True
            else:
                self.log_result("authentication", "health_check", False, f"API returned status {response.status_code}")
                return False
        except Exception as e:
            self.log_result("authentication", "health_check", False, f"API connection failed: {str(e)}")
            return False
    
    def test_user_registration(self):
        """Test user registration endpoint"""
        # Generate unique test data
        timestamp = str(int(time.time()))
        test_data = {
            "username": f"testuser_{timestamp}",
            "display_name": f"Test User {timestamp}",
            "email": f"test_{timestamp}@authorbit.com",
            "password": "SecurePassword123!",
            "bio": "Bitcoin enthusiast and social media pioneer",
            "avatar": "https://example.com/avatar.jpg"
        }
        
        try:
            response = requests.post(f"{self.base_url}/auth/register", 
                                   json=test_data, headers=self.headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if "access_token" in data and "user" in data:
                    self.set_auth_header(data["access_token"])
                    self.test_user_id = data["user"]["id"]
                    self.log_result("authentication", "user_registration", True, 
                                  f"User registered successfully with ID: {self.test_user_id}")
                    return True
                else:
                    self.log_result("authentication", "user_registration", False, 
                                  "Registration response missing required fields")
                    return False
            else:
                error_msg = response.text if response.text else f"Status code: {response.status_code}"
                self.log_result("authentication", "user_registration", False, 
                              f"Registration failed: {error_msg}")
                return False
                
        except Exception as e:
            self.log_result("authentication", "user_registration", False, 
                          f"Registration request failed: {str(e)}")
            return False
    
    def test_user_login(self):
        """Test user login with existing credentials"""
        if not self.test_user_id:
            self.log_result("authentication", "user_login", False, "No test user available for login")
            return False
            
        # Use the same credentials from registration
        timestamp = str(int(time.time()))
        login_data = {
            "email": f"test_{timestamp}@authorbit.com",
            "password": "SecurePassword123!"
        }
        
        try:
            response = requests.post(f"{self.base_url}/auth/login", 
                                   json=login_data, headers=self.headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if "access_token" in data and "user" in data:
                    self.set_auth_header(data["access_token"])
                    self.log_result("authentication", "user_login", True, 
                                  "User login successful")
                    return True
                else:
                    self.log_result("authentication", "user_login", False, 
                                  "Login response missing required fields")
                    return False
            else:
                error_msg = response.text if response.text else f"Status code: {response.status_code}"
                self.log_result("authentication", "user_login", False, 
                              f"Login failed: {error_msg}")
                return False
                
        except Exception as e:
            self.log_result("authentication", "user_login", False, 
                          f"Login request failed: {str(e)}")
            return False
    
    def test_get_current_user(self):
        """Test getting current user profile"""
        if not self.auth_token:
            self.log_result("authentication", "get_current_user", False, "No auth token available")
            return False
            
        try:
            response = requests.get(f"{self.base_url}/auth/me", 
                                  headers=self.headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                required_fields = ["id", "username", "email", "btc_burned"]
                if all(field in data for field in required_fields):
                    self.log_result("authentication", "get_current_user", True, 
                                  f"User profile retrieved: {data['username']}")
                    return True
                else:
                    self.log_result("authentication", "get_current_user", False, 
                                  "User profile missing required fields")
                    return False
            else:
                error_msg = response.text if response.text else f"Status code: {response.status_code}"
                self.log_result("authentication", "get_current_user", False, 
                              f"Get user failed: {error_msg}")
                return False
                
        except Exception as e:
            self.log_result("authentication", "get_current_user", False, 
                          f"Get user request failed: {str(e)}")
            return False
    
    def test_create_post(self):
        """Test creating a new post"""
        if not self.auth_token:
            self.log_result("posts", "create_post", False, "No auth token available")
            return False
            
        post_data = {
            "content": "Just burned some #Bitcoin for the cause! 🔥 This is the future of social media. #AuthorBit #ProofOfBurn",
            "images": ["https://example.com/bitcoin-burn.jpg"]
        }
        
        try:
            response = requests.post(f"{self.base_url}/posts", 
                                   json=post_data, headers=self.headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if "id" in data and "content" in data:
                    self.test_post_id = data["id"]
                    self.log_result("posts", "create_post", True, 
                                  f"Post created successfully with ID: {self.test_post_id}")
                    return True
                else:
                    self.log_result("posts", "create_post", False, 
                                  "Post creation response missing required fields")
                    return False
            else:
                error_msg = response.text if response.text else f"Status code: {response.status_code}"
                self.log_result("posts", "create_post", False, 
                              f"Post creation failed: {error_msg}")
                return False
                
        except Exception as e:
            self.log_result("posts", "create_post", False, 
                          f"Post creation request failed: {str(e)}")
            return False
    
    def test_get_posts(self):
        """Test retrieving posts feed"""
        try:
            response = requests.get(f"{self.base_url}/posts?limit=10", 
                                  headers=self.headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("posts", "get_posts", True, 
                                  f"Retrieved {len(data)} posts from feed")
                    return True
                else:
                    self.log_result("posts", "get_posts", False, 
                                  "Posts response is not a list")
                    return False
            else:
                error_msg = response.text if response.text else f"Status code: {response.status_code}"
                self.log_result("posts", "get_posts", False, 
                              f"Get posts failed: {error_msg}")
                return False
                
        except Exception as e:
            self.log_result("posts", "get_posts", False, 
                          f"Get posts request failed: {str(e)}")
            return False
    
    def test_like_post(self):
        """Test liking a post"""
        if not self.auth_token or not self.test_post_id:
            self.log_result("posts", "like_post", False, "No auth token or test post available")
            return False
            
        try:
            response = requests.post(f"{self.base_url}/posts/{self.test_post_id}/like", 
                                   headers=self.headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if "liked" in data and "likes_count" in data:
                    self.log_result("posts", "like_post", True, 
                                  f"Post liked successfully. Likes count: {data['likes_count']}")
                    return True
                else:
                    self.log_result("posts", "like_post", False, 
                                  "Like response missing required fields")
                    return False
            else:
                error_msg = response.text if response.text else f"Status code: {response.status_code}"
                self.log_result("posts", "like_post", False, 
                              f"Like post failed: {error_msg}")
                return False
                
        except Exception as e:
            self.log_result("posts", "like_post", False, 
                          f"Like post request failed: {str(e)}")
            return False
    
    def test_repost(self):
        """Test reposting a post"""
        if not self.auth_token or not self.test_post_id:
            self.log_result("posts", "repost", False, "No auth token or test post available")
            return False
            
        try:
            response = requests.post(f"{self.base_url}/posts/{self.test_post_id}/repost", 
                                   headers=self.headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if "reposted" in data and "reposts_count" in data:
                    self.log_result("posts", "repost", True, 
                                  f"Post reposted successfully. Reposts count: {data['reposts_count']}")
                    return True
                else:
                    self.log_result("posts", "repost", False, 
                                  "Repost response missing required fields")
                    return False
            else:
                error_msg = response.text if response.text else f"Status code: {response.status_code}"
                self.log_result("posts", "repost", False, 
                              f"Repost failed: {error_msg}")
                return False
                
        except Exception as e:
            self.log_result("posts", "repost", False, 
                          f"Repost request failed: {str(e)}")
            return False
    
    def test_zap_post(self):
        """Test zapping a post with sats"""
        if not self.auth_token or not self.test_post_id:
            self.log_result("posts", "zap_post", False, "No auth token or test post available")
            return False
            
        zap_data = {
            "amount": 1000  # 1000 sats
        }
        
        try:
            response = requests.post(f"{self.base_url}/posts/{self.test_post_id}/zap", 
                                   json=zap_data, headers=self.headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if "zap_amount" in data:
                    self.log_result("posts", "zap_post", True, 
                                  f"Post zapped successfully. Total zap amount: {data['zap_amount']} sats")
                    return True
                else:
                    self.log_result("posts", "zap_post", False, 
                                  "Zap response missing required fields")
                    return False
            else:
                error_msg = response.text if response.text else f"Status code: {response.status_code}"
                self.log_result("posts", "zap_post", False, 
                              f"Zap post failed: {error_msg}")
                return False
                
        except Exception as e:
            self.log_result("posts", "zap_post", False, 
                          f"Zap post request failed: {str(e)}")
            return False
    
    def test_record_burn(self):
        """Test recording Bitcoin burn transaction"""
        if not self.auth_token:
            self.log_result("bitcoin_burning", "record_burn", False, "No auth token available")
            return False
            
        burn_data = {
            "amount": 0.001,  # 0.001 BTC
            "tx_hash": f"test_tx_{uuid.uuid4().hex[:16]}"
        }
        
        try:
            response = requests.post(f"{self.base_url}/users/burn", 
                                   json=burn_data, headers=self.headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if "success" in data and "total_burned" in data:
                    self.log_result("bitcoin_burning", "record_burn", True, 
                                  f"Burn recorded successfully. Total burned: {data['total_burned']} BTC")
                    return True
                else:
                    self.log_result("bitcoin_burning", "record_burn", False, 
                                  "Burn response missing required fields")
                    return False
            else:
                error_msg = response.text if response.text else f"Status code: {response.status_code}"
                self.log_result("bitcoin_burning", "record_burn", False, 
                              f"Record burn failed: {error_msg}")
                return False
                
        except Exception as e:
            self.log_result("bitcoin_burning", "record_burn", False, 
                          f"Record burn request failed: {str(e)}")
            return False
    
    def test_leaderboard(self):
        """Test getting Bitcoin burning leaderboard"""
        try:
            response = requests.get(f"{self.base_url}/users/leaderboard?limit=10", 
                                  headers=self.headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("bitcoin_burning", "leaderboard", True, 
                                  f"Retrieved leaderboard with {len(data)} users")
                    return True
                else:
                    self.log_result("bitcoin_burning", "leaderboard", False, 
                                  "Leaderboard response is not a list")
                    return False
            else:
                error_msg = response.text if response.text else f"Status code: {response.status_code}"
                self.log_result("bitcoin_burning", "leaderboard", False, 
                              f"Get leaderboard failed: {error_msg}")
                return False
                
        except Exception as e:
            self.log_result("bitcoin_burning", "leaderboard", False, 
                          f"Get leaderboard request failed: {str(e)}")
            return False
    
    def test_notifications(self):
        """Test getting user notifications"""
        if not self.auth_token:
            self.log_result("notifications", "get_notifications", False, "No auth token available")
            return False
            
        try:
            response = requests.get(f"{self.base_url}/notifications?limit=10", 
                                  headers=self.headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("notifications", "get_notifications", True, 
                                  f"Retrieved {len(data)} notifications")
                    return True
                else:
                    self.log_result("notifications", "get_notifications", False, 
                                  "Notifications response is not a list")
                    return False
            else:
                error_msg = response.text if response.text else f"Status code: {response.status_code}"
                self.log_result("notifications", "get_notifications", False, 
                              f"Get notifications failed: {error_msg}")
                return False
                
        except Exception as e:
            self.log_result("notifications", "get_notifications", False, 
                          f"Get notifications request failed: {str(e)}")
            return False
    
    def test_trending_topics(self):
        """Test getting trending hashtags"""
        try:
            response = requests.get(f"{self.base_url}/trending/topics?limit=10", 
                                  headers=self.headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("trending", "get_trending_topics", True, 
                                  f"Retrieved {len(data)} trending topics")
                    return True
                else:
                    self.log_result("trending", "get_trending_topics", False, 
                                  "Trending topics response is not a list")
                    return False
            else:
                error_msg = response.text if response.text else f"Status code: {response.status_code}"
                self.log_result("trending", "get_trending_topics", False, 
                              f"Get trending topics failed: {error_msg}")
                return False
                
        except Exception as e:
            self.log_result("trending", "get_trending_topics", False, 
                          f"Get trending topics request failed: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all backend API tests"""
        print("🚀 Starting Authorbit Backend API Tests")
        print("=" * 60)
        
        # Health check first
        if not self.test_health_check():
            print("❌ API health check failed. Stopping tests.")
            return False
        
        # Authentication tests
        print("\n🔐 Testing Authentication System...")
        self.test_user_registration()
        self.test_user_login()
        self.test_get_current_user()
        
        # Post management tests
        print("\n📝 Testing Post Management System...")
        self.test_create_post()
        self.test_get_posts()
        self.test_like_post()
        self.test_repost()
        self.test_zap_post()
        
        # Bitcoin burning tests
        print("\n🔥 Testing Bitcoin Burning System...")
        self.test_record_burn()
        self.test_leaderboard()
        
        # Additional features
        print("\n🔔 Testing Additional Features...")
        self.test_notifications()
        self.test_trending_topics()
        
        # Summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        total_tests = 0
        passed_tests = 0
        
        for category, tests in self.results.items():
            if tests:
                print(f"\n{category.upper()}:")
                for test_name, result in tests.items():
                    status = "✅ PASS" if result["success"] else "❌ FAIL"
                    print(f"  {status} {test_name}")
                    total_tests += 1
                    if result["success"]:
                        passed_tests += 1
        
        print(f"\n📈 Overall Results: {passed_tests}/{total_tests} tests passed")
        
        if passed_tests == total_tests:
            print("🎉 All tests passed! Backend API is working correctly.")
            return True
        else:
            print(f"⚠️  {total_tests - passed_tests} tests failed. Check the details above.")
            return False

def main():
    """Main test execution"""
    tester = AuthorbitAPITester()
    success = tester.run_all_tests()
    
    # Save detailed results to file
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump(tester.results, f, indent=2)
    
    print(f"\n📄 Detailed results saved to: /app/backend_test_results.json")
    
    return success

if __name__ == "__main__":
    main()