import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import CategoryCard from '../components/CategoryCard';
import './CategoryList.css';

const CategoryList = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  // Categories data
  const allCategories = [
    {
      id: 'spiritual',
      title: 'Spiritual Journeys',
      icon: '🕉️',
      description: 'Explore sacred destinations and experience divine energy at ancient temples and holy sites.',
      type: 'spiritual'
    },
    {
      id: 'adventure',
      title: 'Adventure & Trekking',
      icon: '⛰️',
      description: 'Thrilling treks, water sports, and adrenaline-pumping activities for adventure seekers.',
      type: 'adventure'
    },
    {
      id: 'nature',
      title: 'Nature & Wildlife',
      icon: '🌿',
      description: 'Immerse yourself in breathtaking landscapes and encounter exotic wildlife.',
      type: 'nature'
    },
    {
      id: 'culinary',
      title: 'Culinary Tours',
      icon: '🍲',
      description: 'Savor authentic local cuisines and learn traditional cooking methods.',
      type: 'food'
    },
    {
      id: 'heritage',
      title: 'Heritage & Culture',
      icon: '🏛️',
      description: 'Discover ancient monuments, historical sites, and rich cultural traditions.',
      type: 'heritage'
    },
    {
      id: 'wellness',
      title: 'Wellness Retreats',
      icon: '🧘',
      description: 'Rejuvenate your mind, body, and soul with yoga and wellness retreats.',
      type: 'wellness'
    },
    {
      id: 'beach',
      title: 'Beach Getaways',
      icon: '🏖️',
      description: 'Relax on pristine beaches and enjoy water sports in tropical paradises.',
      type: 'beach'
    },
    {
      id: 'wildlife',
      title: 'Wildlife Safaris',
      icon: '🦁',
      description: 'Embark on exciting safaris to spot majestic wildlife in their natural habitats.',
      type: 'wildlife'
    }
  ];

  // Popular categories (can be based on analytics in real app)
  const popularIds = ['spiritual', 'adventure', 'beach', 'heritage'];
  const trendingIds = ['wellness', 'culinary', 'nature'];
  const newIds = ['wildlife'];

  // Filter and search logic
  const filteredCategories = useMemo(() => {
    let filtered = [...allCategories];

    // Apply filter
    if (activeFilter === 'popular') {
      filtered = filtered.filter(cat => popularIds.includes(cat.id));
    } else if (activeFilter === 'trending') {
      filtered = filtered.filter(cat => trendingIds.includes(cat.id));
    } else if (activeFilter === 'new') {
      filtered = filtered.filter(cat => newIds.includes(cat.id));
    }

    // Apply search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(cat => 
        cat.title.toLowerCase().includes(query) ||
        cat.description.toLowerCase().includes(query) ||
        cat.type.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [searchQuery, activeFilter]);

  const handleFilterClick = (filter) => {
    setActiveFilter(filter);
  };

  return (
    <div className="category-list-container">
      <div className="category-list-header">
        <h1>Explore Travel Experiences</h1>
        <p>Discover unique travel experiences curated just for you</p>
      </div>
      
      <div className="search-filter-bar">
        <div className="search-box">
          <input 
            type="text" 
            placeholder="Search categories..." 
            className="search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <span className="search-icon">🔍</span>
        </div>
        <div className="filter-options">
          <button 
            className={`filter-button ${activeFilter === 'all' ? 'active' : ''}`}
            onClick={() => handleFilterClick('all')}
          >
            All
          </button>
          <button 
            className={`filter-button ${activeFilter === 'popular' ? 'active' : ''}`}
            onClick={() => handleFilterClick('popular')}
          >
            Popular
          </button>
          <button 
            className={`filter-button ${activeFilter === 'trending' ? 'active' : ''}`}
            onClick={() => handleFilterClick('trending')}
          >
            Trending
          </button>
          <button 
            className={`filter-button ${activeFilter === 'new' ? 'active' : ''}`}
            onClick={() => handleFilterClick('new')}
          >
            New
          </button>
        </div>
      </div>
      
      {filteredCategories.length > 0 ? (
        <div className="categories-grid">
          {filteredCategories.map(category => (
            <CategoryCard 
              key={category.id} 
              category={category} 
              onClick={() => navigate(`/category/${category.id}`)}
            />
          ))}
        </div>
      ) : (
        <div className="no-results">
          <p>No categories found matching your search.</p>
          <button 
            className="clear-search-button"
            onClick={() => {
              setSearchQuery('');
              setActiveFilter('all');
            }}
          >
            Clear Filters
          </button>
        </div>
      )}
      
      <div className="newsletter-cta">
        <h2>Get Travel Inspiration in Your Inbox</h2>
        <p>Subscribe to receive personalized travel recommendations and exclusive offers</p>
        <div className="newsletter-form">
          <input 
            type="email" 
            placeholder="Enter your email address" 
            className="email-input"
          />
          <button className="subscribe-button">Subscribe</button>
        </div>
      </div>
    </div>
  );
};

export default CategoryList;
