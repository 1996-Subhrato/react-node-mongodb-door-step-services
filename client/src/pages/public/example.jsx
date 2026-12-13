import React, { useState } from 'react';
import './example.css';

const BathroomCleaningPage = () => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const services = [
    {
      name: 'Packages',
      imgSrc: 'photo.jpeg', // Replace with the actual image path
    },
    {
      name: 'Bathroom cleaning',
      imgSrc: 'bathroom-cleaning-icon.jpg', // Replace with the actual image path
    },
    {
      name: 'Mini services',
      imgSrc: 'mini-services-icon.jpg', // Replace with the actual image path
    },
    {
      name: 'Mini services',
      imgSrc: 'photo.jpeg', // Replace with the actual image path
    },
    {
      name: 'Mini services',
      imgSrc: 'photo.jpeg', // Replace with the actual image path
    },
    {
      name: 'Mini services',
      imgSrc: 'photo.jpeg', // Replace with the actual image path
    },

  ];


  return (
    <div className="bathroom-cleaning-page">
      {/* Header */}
      <div className="header">
        <h1>Bathroom cleaning</h1>
        <div className="rating">
          <span className="rating-score">4.80</span>
          <span className="reviews">408K reviews</span>
        </div>
      </div>

      <div className="content-container">
        {/* Service Selection */}
        <div className="service-card-container">
          <h3>Select a service</h3>
          <div className="service-cards">
            {services.map((service, index) => (
              <div key={index} className="service-card">
                <img src={service.imgSrc} alt={service.name} className="service-image" />
                <p>{service.name}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

};

export default BathroomCleaningPage;
