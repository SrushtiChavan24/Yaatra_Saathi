import React from 'react';
import { useNavigate } from 'react-router-dom';
import './CategoryCard.css';

const CategoryCard = ({ category }) => {
  const navigate = useNavigate();
  
  // Handle card click to navigate to category detail page
  const handleCardClick = () => {
    navigate(`/category/${category.id}`);
  };

  return (
    <div 
      className={`category-card ${category.type.toLowerCase()}`}
      onClick={handleCardClick}
    >
      <div className="category-icon">{category.icon}</div>
      <div className="category-content">
        <h3>{category.title}</h3>
        <p>{category.description}</p>
        <span className="explore-link">Explore →</span>
      </div>
    </div>
  );
};

export default CategoryCard;
