// src/pages/Profile.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

// Premium Profile Card
const ProfileCard = ({ user }) => (
  <div className="bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 p-8 relative overflow-hidden group">
    {/* Shine Effect */}
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
    
    <div className="relative z-10">
      <div className="flex items-center gap-6 mb-6">
        <div className="relative">
          <div className="w-24 h-24 bg-gradient-to-r from-orange-500 to-pink-500 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-2xl">
            {user?.username?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 rounded-full border-4 border-gray-900 flex items-center justify-center">
            <span className="text-white text-xs">✓</span>
          </div>
        </div>
        <div>
          <h2 className="text-3xl font-black text-white mb-2">
            {user?.first_name} {user?.last_name}
          </h2>
          <p className="text-white/70">@{user?.username}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
          <div className="text-white/70 text-sm mb-1">Member Since</div>
          <div className="text-white font-semibold">{user?.join_date || '2024'}</div>
        </div>
        <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
          <div className="text-white/70 text-sm mb-1">Account Type</div>
          <div className="text-orange-300 font-semibold capitalize">{user?.user_type || 'Customer'}</div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-3 text-white/80">
          <span className="text-xl">📧</span>
          <span>{user?.email}</span>
        </div>
        <div className="flex items-center gap-3 text-white/80">
          <span className="text-xl">📱</span>
          <span>{user?.phone_number || '+251 XXX XXX XXX'}</span>
        </div>
        <div className="flex items-center gap-3 text-white/80">
          <span className="text-xl">🏠</span>
          <span>{user?.address || 'Addis Ababa, Ethiopia'}</span>
        </div>
      </div>
    </div>
  </div>
);

// Premium Stats Card
const StatsCard = ({ icon, label, value, color = 'orange' }) => {
  const colors = {
    orange: 'from-orange-500 to-pink-500',
    blue: 'from-blue-500 to-purple-500',
    green: 'from-green-500 to-emerald-500',
    purple: 'from-purple-500 to-pink-500'
  };

  return (
    <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 border border-white/20 group hover:bg-white/15 transition-all duration-500">
      <div className="flex items-center gap-4">
        <div className={`w-16 h-16 bg-gradient-to-r ${colors[color]} rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
          {icon}
        </div>
        <div>
          <div className="text-white/70 text-sm mb-1">{label}</div>
          <div className="text-2xl font-black text-white">{value}</div>
        </div>
      </div>
    </div>
  );
};

// Premium Activity Item
const ActivityItem = ({ icon, title, description, time, color = 'orange' }) => {
  const colors = {
    orange: 'text-orange-300',
    blue: 'text-blue-300',
    green: 'text-green-300',
    purple: 'text-purple-300'
  };

  return (
    <div className="flex items-start gap-4 p-4 rounded-2xl group hover:bg-white/5 transition-all duration-300">
      <div className={`text-2xl ${colors[color]} group-hover:scale-110 transition-transform duration-300`}>
        {icon}
      </div>
      <div className="flex-1">
        <div className="text-white font-semibold mb-1">{title}</div>
        <div className="text-white/70 text-sm mb-2">{description}</div>
        <div className="text-white/50 text-xs">{time}</div>
      </div>
    </div>
  );
};

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  // Mock user stats
  const userStats = [
    { icon: '🛒', label: 'Total Orders', value: '24', color: 'orange' },
    { icon: '⭐', label: 'Reviews', value: '18', color: 'blue' },
    { icon: '💎', label: 'Member Level', value: 'Elite', color: 'green' },
    { icon: '🎁', label: 'Reward Points', value: '1,250', color: 'purple' }
  ];

  // Mock activity data
  const activities = [
    { icon: '🛒', title: 'Order Placed', description: 'Premium Coffee Beans', time: '2 hours ago', color: 'orange' },
    { icon: '⭐', title: 'Review Submitted', description: 'Organic Honey - 5 Stars', time: '1 day ago', color: 'blue' },
    { icon: '🎁', title: 'Reward Earned', description: '100 points for purchase', time: '2 days ago', color: 'green' },
    { icon: '📧', title: 'Newsletter Subscribed', description: 'Premium updates', time: '1 week ago', color: 'purple' }
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-white/30 border-t-orange-400 mx-auto mb-4"></div>
          <p className="text-white text-lg font-semibold">Loading Premium Profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl lg:text-6xl font-black text-white mb-6 drop-shadow-2xl">
            PREMIUM <span className="bg-gradient-to-r from-orange-400 to-pink-400 bg-clip-text text-transparent">PROFILE</span>
          </h1>
          <p className="text-xl text-white/70">Manage your elite account and preferences</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Main Profile Card */}
          <div className="lg:col-span-2">
            <ProfileCard user={user} />
          </div>

          {/* Quick Actions */}
          <div className="space-y-4">
            <button
              onClick={() => navigate('/products')}
              className="w-full bg-gradient-to-r from-orange-500 to-pink-500 text-white py-4 rounded-2xl font-bold text-lg shadow-2xl hover:from-orange-600 hover:to-pink-600 transform hover:-translate-y-1 transition-all duration-500 text-center"
            >
              🛍️ SHOP PREMIUM
            </button>
            <button
              onClick={() => navigate('/cart')}
              className="w-full border-2 border-white/30 text-white py-4 rounded-2xl font-bold text-lg hover:bg-white hover:text-gray-900 transition-all duration-500 text-center backdrop-blur-sm"
            >
              🛒 VIEW CART
            </button>
            <button
              onClick={handleLogout}
              className="w-full border-2 border-red-400/50 text-red-300 py-4 rounded-2xl font-bold text-lg hover:bg-red-500 hover:text-white transition-all duration-500 text-center"
            >
              🚪 LOGOUT
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {userStats.map((stat, index) => (
            <StatsCard
              key={index}
              icon={stat.icon}
              label={stat.label}
              value={stat.value}
              color={stat.color}
            />
          ))}
        </div>

        {/* Tabs */}
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 overflow-hidden">
          {/* Tab Headers */}
          <div className="flex border-b border-white/20">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'activity', label: 'Activity' },
              { id: 'settings', label: 'Settings' },
              { id: 'preferences', label: 'Preferences' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-6 text-lg font-semibold transition-all duration-300 ${
                  activeTab === tab.id
                    ? 'text-orange-300 border-b-2 border-orange-300 bg-white/5'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="p-8">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <h3 className="text-2xl font-black text-white mb-4">Welcome Back, Elite Member! 👋</h3>
                <p className="text-white/80 text-lg leading-relaxed">
                  You're part of our exclusive premium community. Enjoy personalized shopping experiences, 
                  early access to new products, and elite customer support.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                  <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                    <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                      <span className="text-orange-300">🎁</span>
                      Your Benefits
                    </h4>
                    <ul className="text-white/70 space-y-2">
                      <li>• Free premium delivery</li>
                      <li>• Exclusive product access</li>
                      <li>• Priority customer support</li>
                      <li>• Early sale access</li>
                    </ul>
                  </div>
                  
                  <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                    <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                      <span className="text-green-300">⭐</span>
                      Member Status
                    </h4>
                    <div className="text-white/70">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                        <span>Elite Member - Active</span>
                      </div>
                      <p className="text-sm">Renewal: December 2024</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'activity' && (
              <div>
                <h3 className="text-2xl font-black text-white mb-6">Recent Activity</h3>
                <div className="space-y-2">
                  {activities.map((activity, index) => (
                    <ActivityItem
                      key={index}
                      icon={activity.icon}
                      title={activity.title}
                      description={activity.description}
                      time={activity.time}
                      color={activity.color}
                    />
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div>
                <h3 className="text-2xl font-black text-white mb-6">Account Settings</h3>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="text-white font-semibold">Personal Information</h4>
                      <div className="space-y-3">
                        <input
                          type="text"
                          placeholder="First Name"
                          defaultValue={user.first_name}
                          className="w-full bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-white placeholder-white/50 outline-none focus:border-orange-400 transition-colors duration-300"
                        />
                        <input
                          type="text"
                          placeholder="Last Name"
                          defaultValue={user.last_name}
                          className="w-full bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-white placeholder-white/50 outline-none focus:border-orange-400 transition-colors duration-300"
                        />
                        <input
                          type="email"
                          placeholder="Email"
                          defaultValue={user.email}
                          className="w-full bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-white placeholder-white/50 outline-none focus:border-orange-400 transition-colors duration-300"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <h4 className="text-white font-semibold">Preferences</h4>
                      <div className="space-y-3">
                        <select className="w-full bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-white outline-none focus:border-orange-400 transition-colors duration-300">
                          <option>English</option>
                          <option>Amharic</option>
                        </select>
                        <select className="w-full bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-white outline-none focus:border-orange-400 transition-colors duration-300">
                          <option>USD ($)</option>
                          <option>ETB (Br)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  
                  <button className="bg-gradient-to-r from-orange-500 to-pink-500 text-white px-8 py-3 rounded-2xl font-bold hover:from-orange-600 hover:to-pink-600 transition-all duration-300">
                    💾 Save Changes
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'preferences' && (
              <div>
                <h3 className="text-2xl font-black text-white mb-6">Communication Preferences</h3>
                <div className="space-y-4">
                  {[
                    { label: 'Product Updates', description: 'Get notified about new premium products' },
                    { label: 'Special Offers', description: 'Receive exclusive discounts and promotions' },
                    { label: 'Newsletter', description: 'Weekly curated content and tips' },
                    { label: 'Order Updates', description: 'Real-time notifications about your orders' }
                  ].map((pref, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                      <div>
                        <div className="text-white font-semibold">{pref.label}</div>
                        <div className="text-white/70 text-sm">{pref.description}</div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-12 h-6 bg-white/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-6 after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-orange-500"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;