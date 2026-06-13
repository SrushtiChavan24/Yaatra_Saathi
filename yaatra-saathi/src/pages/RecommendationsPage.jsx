import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import './RecommendationsPage.css';

const baseRecommendations = [
  { id: 1, title: 'Spiritual Varanasi Retreat', type: 'spiritual', price: '₹12,000', image: '🕉️' },
  { id: 2, title: 'Himalayan Adventure Trek', type: 'adventure', price: '₹8,500', image: '⛰️' },
  { id: 3, title: 'Goa Eco Beach Stay', type: 'nature', price: '₹15,000', image: '🏖️' },
  { id: 4, title: 'Jaipur Heritage Walk', type: 'history', price: '₹9,000', image: '🏰' },
];

const typeLabels = {
  spiritual: 'Spiritual',
  adventure: 'Adventure',
  nature: 'Nature',
  history: 'History',
};

const RecommendationsPage = () => {
  const { category } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const normalizedCategory = (category || '').toLowerCase();
  const categoryLabel = typeLabels[normalizedCategory] || 'Trips';

  const items = useMemo(() => {
    // Generate 50+ mock recommendations based on category
    const base = baseRecommendations.filter((r) => r.type === normalizedCategory || !normalizedCategory);
    const source = base.length > 0 ? base : baseRecommendations;

    const result = [];
    for (let i = 0; i < 60; i += 1) {
      const template = source[i % source.length];
      result.push({
        id: `${template.type}-${i + 1}`,
        title: `${template.title} #${i + 1}`,
        type: template.type,
        price: template.price,
        image: template.image,
        nights: 3 + (i % 5),
      });
    }
    return result;
  }, [normalizedCategory]);

  const parsePrice = (priceStr) => {
    if (typeof priceStr === 'number') return priceStr;
    const num = parseInt(String(priceStr).replace(/[^0-9]/g, ''), 10);
    return isNaN(num) ? 0 : num;
  };

  const handleBookNow = (item) => {
    const price = parsePrice(item.price);
    navigate('/payment', {
      state: {
        items: [{
          id: item.id,
          type: 'recommendation',
          title: item.title,
          subtitle: `${categoryLabel} · ${item.nights} nights`,
          price,
          quantity: 1,
        }],
        subtotal: price,
        total: price,
        discountAmount: 0,
      },
    });
  };

  const handleAddToCart = (item) => {
    const price = parsePrice(item.price);
    addToCart({
      id: item.id,
      type: 'recommendation',
      title: item.title,
      subtitle: `${categoryLabel} · ${item.nights} nights`,
      price,
    });
    alert('Added to cart!');
  };

  return (
    <div className="reco-page-container">
      <div className="reco-header">
        <h1>{categoryLabel} Recommendations</h1>
        <p>Curated experiences for you. Browse and add to your cart to book later.</p>
      </div>

      <div className="reco-grid">
        {items.map((item) => (
          <div key={item.id} className="reco-card">
            <div className="reco-card-image">{item.image}</div>
            <div className="reco-card-body">
              <span className={`reco-tag ${item.type}`}>{typeLabels[item.type] || 'Trip'}</span>
              <h3>{item.title}</h3>
              <p className="reco-meta">
                {item.nights} nights · {item.price}
              </p>
              <div className="reco-footer">
                <button
                  type="button"
                  className="reco-book-btn"
                  onClick={() => handleBookNow(item)}
                >
                  Book Now
                </button>
                <button
                  type="button"
                  className="reco-cart-btn"
                  onClick={() => handleAddToCart(item)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecommendationsPage;


