/**
 * MapsPage Component
 * Interactive map with pin management using Leaflet and OpenStreetMap
 * 
 * LOCALSTORAGE KEYS:
 * - 'ys_pins_v1': Array of pin objects with structure:
 *   { id, name, note, lat, lng, type, budgetImpact, tags, isFavorite, createdAt }
 * 
 * BACKEND HOOKS (marked with TODO comments):
 * - Line ~200: Replace computeRecommendations() with backend API call
 * - Line ~350: Add real-time weather data integration
 * - Line ~360: Add traffic data integration
 * - Line ~370: Replace heuristic recommendations with ML model predictions
 * 
 * TILE SERVER:
 * Currently using OpenStreetMap tiles. To change, update TileLayer url prop.
 * Alternative: Mapbox, CartoDB, etc. (may require API keys)
 */

import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import PinnedLocationCard from '../components/PinnedLocationCard';
import MapControls from '../components/MapControls';
import PinFormModal from '../components/PinFormModal';
import RecommendationsPanel from '../components/RecommendationsPanel';
import { loadPins, savePins, exportPins, importPins } from '../utils/pinsStorage';
import './MapsPage.css';

// Fix for default marker icons in Leaflet with React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icons for different pin types
const createCustomIcon = (type, isFavorite) => {
  let color = '#3388ff'; // Default blue
  
  if (isFavorite) {
    color = '#f59e0b'; // Gold for favorites
  } else {
    switch (type) {
      case 'visited':
        color = '#16a34a'; // Green
        break;
      case 'favorite':
        color = '#f59e0b'; // Gold
        break;
      case 'future':
      default:
        color = '#3b82f6'; // Blue
        break;
    }
  }

  return L.divIcon({
    className: 'custom-pin-icon',
    html: `<div style="
      background-color: ${color};
      width: 30px;
      height: 30px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 3px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    "></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -30]
  });
};

// Current location marker (pulsing dot)
const createLocationIcon = () => {
  return L.divIcon({
    className: 'current-location-icon',
    html: `<div style="
      width: 20px;
      height: 20px;
      background: #3b82f6;
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.3);
      animation: pulse 2s infinite;
    "></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10]
  });
};

// Component to handle map clicks
function MapClickHandler({ onMapClick }) {
  useMapEvents({
    dblclick: (e) => {
      onMapClick(e.latlng);
    }
  });
  return null;
}

// Component to center map programmatically
function MapCenter({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, zoom || map.getZoom());
    }
  }, [center, zoom, map]);
  return null;
}

const MapsPage = () => {
  const [pins, setPins] = useState([]);
  const [showPinForm, setShowPinForm] = useState(false);
  const [selectedPin, setSelectedPin] = useState(null);
  const [clickPosition, setClickPosition] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all', 'future', 'visited', 'favorites'
  const [highlightedPinId, setHighlightedPinId] = useState(null);
  const [mapCenter, setMapCenter] = useState([20.5937, 78.9629]); // Center of India
  const [mapZoom, setMapZoom] = useState(5);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationPermission, setLocationPermission] = useState('prompt'); // 'granted', 'denied', 'prompt'
  const [isLocating, setIsLocating] = useState(false);
  const [currentLayer, setCurrentLayer] = useState('standard'); // 'standard', 'satellite'
  
  const pinsListRef = useRef(null);
  const pinCardRefs = useRef({});
  const mapRef = useRef(null);

  // Load pins from localStorage on mount
  useEffect(() => {
    const savedPins = loadPins();
    setPins(savedPins);
    
    // Migrate old localStorage key if exists
    const oldPins = localStorage.getItem('ys_map_pins');
    if (oldPins && savedPins.length === 0) {
      try {
        const migratedPins = JSON.parse(oldPins);
        setPins(migratedPins);
        savePins(migratedPins);
        localStorage.removeItem('ys_map_pins');
      } catch (e) {
        console.error('Error migrating pins:', e);
      }
    }
  }, []);

  // Save pins to localStorage whenever pins change
  useEffect(() => {
    if (pins.length >= 0) {
      savePins(pins);
    }
  }, [pins]);

  // Request geolocation on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCurrentLocation([latitude, longitude]);
          setLocationPermission('granted');
          // Optionally center map on user location
          // setMapCenter([latitude, longitude]);
          // setMapZoom(12);
        },
        (error) => {
          console.log('Geolocation error:', error);
          setLocationPermission('denied');
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    }
  }, []);

  const handleMapClick = (latlng) => {
    setClickPosition(latlng);
    setSelectedPin(null);
    setShowPinForm(true);
  };

  const handleAddPinAtCenter = () => {
    // Get map center from ref
    if (mapRef.current) {
      const center = mapRef.current.getCenter();
      setClickPosition({ lat: center.lat, lng: center.lng });
      setSelectedPin(null);
      setShowPinForm(true);
    }
  };

  const handleCenterOnMe = () => {
    if (currentLocation) {
      setMapCenter(currentLocation);
      setMapZoom(12);
    } else {
      setIsLocating(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCurrentLocation([latitude, longitude]);
          setMapCenter([latitude, longitude]);
          setMapZoom(12);
          setLocationPermission('granted');
          setIsLocating(false);
        },
        (error) => {
          console.error('Geolocation error:', error);
          setLocationPermission('denied');
          setIsLocating(false);
          alert('Unable to get your location. Please check your browser permissions.');
        },
        {
          enableHighAccuracy: true,
          timeout: 10000
        }
      );
    }
  };

  const handleLayerToggle = () => {
    setCurrentLayer(currentLayer === 'standard' ? 'satellite' : 'standard');
  };

  const handleSavePin = (formData) => {
    if (!formData.name.trim() || (!clickPosition && !selectedPin)) return;

    const position = clickPosition || { lat: selectedPin.lat, lng: selectedPin.lng };

    const newPin = {
      id: selectedPin ? selectedPin.id : `pin_${Date.now()}`,
      name: formData.name,
      note: formData.note || '',
      lat: position.lat,
      lng: position.lng,
      type: formData.type || 'future',
      budgetImpact: formData.budgetImpact || null,
      tags: formData.tags || [],
      isFavorite: formData.isFavorite || false,
      createdAt: selectedPin ? selectedPin.createdAt : new Date().toISOString()
    };

    if (selectedPin) {
      // Update existing pin
      setPins(pins.map(p => p.id === selectedPin.id ? newPin : p));
    } else {
      // Add new pin
      setPins([...pins, newPin]);
      
      // Auto-scroll and highlight new pin
      setTimeout(() => {
        setHighlightedPinId(newPin.id);
        const pinElement = pinCardRefs.current[newPin.id];
        if (pinElement && pinsListRef.current) {
          pinElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        // Remove highlight after animation
        setTimeout(() => {
          setHighlightedPinId(null);
        }, 2000);
      }, 100);
    }

    setShowPinForm(false);
    setSelectedPin(null);
    setClickPosition(null);
  };

  const handleEditPin = (pin) => {
    setSelectedPin(pin);
    setClickPosition({ lat: pin.lat, lng: pin.lng });
    setShowPinForm(true);
  };

  const handleDeletePin = (pinId) => {
    if (window.confirm('Are you sure you want to delete this pin?')) {
      setPins(pins.filter(p => p.id !== pinId));
    }
  };

  const handleToggleFavorite = (pinId) => {
    setPins(pins.map(p => 
      p.id === pinId ? { ...p, isFavorite: !p.isFavorite } : p
    ));
  };

  const handleViewOnMap = (pin) => {
    setMapCenter([pin.lat, pin.lng]);
    setMapZoom(14);
    setHighlightedPinId(pin.id);
    setTimeout(() => setHighlightedPinId(null), 2000);
  };

  const handleExportPins = () => {
    const json = exportPins(pins);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yaatra-saathi-pins-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportPins = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const imported = importPins(event.target.result);
          if (imported) {
            if (window.confirm(`Import ${imported.length} pins? This will replace your current pins.`)) {
              setPins(imported);
            }
          } else {
            alert('Invalid file format. Please select a valid JSON file.');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  // Filter pins based on search and type filter
  const filteredPins = pins.filter(pin => {
    const matchesSearch = !searchQuery || 
      pin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pin.note.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (pin.tags && pin.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())));
    
    const matchesType = filterType === 'all' ||
      (filterType === 'favorites' && pin.isFavorite) ||
      (filterType === 'future' && pin.type === 'future') ||
      (filterType === 'visited' && pin.type === 'visited');
    
    return matchesSearch && matchesType;
  });

  const tileUrl = currentLayer === 'satellite' 
    ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
    : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

  return (
    <div className="maps-container">
      <div className="maps-header">
        <h1>Interactive Travel Map</h1>
        <p>Pin your favorite locations and plan your route</p>
      </div>

      <div className="maps-layout">
        {/* Map Section */}
        <div className="map-section">
          <div className="map-search-bar">
            <input
              type="text"
              placeholder="Search pins..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="map-search-input"
              aria-label="Search pins"
            />
            <span className="search-icon">🔍</span>
          </div>

          <MapContainer
            center={mapCenter}
            zoom={mapZoom}
            style={{ height: '100%', width: '100%', borderRadius: '12px' }}
            whenCreated={(map) => { mapRef.current = map; }}
          >
            <TileLayer
              attribution={currentLayer === 'satellite' 
                ? '&copy; <a href="https://www.esri.com/">Esri</a>'
                : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}
              url={tileUrl}
            />
            <MapCenter center={mapCenter} zoom={mapZoom} />
            <MapClickHandler onMapClick={handleMapClick} />
            
            {/* Current location marker */}
            {currentLocation && (
              <Marker
                position={currentLocation}
                icon={createLocationIcon()}
              >
                <Popup>
                  <div className="pin-popup">
                    <h3>📍 Your Location</h3>
                    <p>You are here</p>
                  </div>
                </Popup>
              </Marker>
            )}
            
            {/* Pinned locations */}
            {filteredPins.map(pin => (
              <Marker
                key={pin.id}
                position={[pin.lat, pin.lng]}
                icon={createCustomIcon(pin.type, pin.isFavorite)}
              >
                <Popup>
                  <div className="pin-popup">
                    <h3>{pin.name}</h3>
                    {pin.note && <p>{pin.note}</p>}
                    {pin.budgetImpact && (
                      <p><strong>Budget:</strong> ₹{pin.budgetImpact.toLocaleString()}</p>
                    )}
                    {pin.tags && pin.tags.length > 0 && (
                      <p><strong>Tags:</strong> {pin.tags.join(', ')}</p>
                    )}
                    <div className="pin-popup-actions">
                      <button onClick={() => handleViewOnMap(pin)}>View</button>
                      <button onClick={() => handleEditPin(pin)}>Edit</button>
                      <button onClick={() => handleToggleFavorite(pin.id)}>
                        {pin.isFavorite ? '★ Unfavorite' : '☆ Favorite'}
                      </button>
                      <button onClick={() => handleDeletePin(pin.id)}>Delete</button>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          <MapControls
            onAddPin={handleAddPinAtCenter}
            onCenterOnMe={handleCenterOnMe}
            onLayerToggle={handleLayerToggle}
            currentLayer={currentLayer}
            locationPermission={locationPermission}
            isLocating={isLocating}
          />
        </div>

        {/* Sidebar */}
        <div className="maps-sidebar">
          {/* Recommendation Panel */}
          <RecommendationsPanel pins={pins} selectedPin={selectedPin} />

          {/* Pins List */}
          <div className="pins-list" ref={pinsListRef}>
            <div className="pins-list-header">
              <h3>📍 Your Pins ({filteredPins.length})</h3>
              <div className="pins-actions">
                <button 
                  className="export-import-btn"
                  onClick={handleExportPins}
                  title="Export pins"
                  aria-label="Export pins"
                >
                  📥 Export
                </button>
                <button 
                  className="export-import-btn"
                  onClick={handleImportPins}
                  title="Import pins"
                  aria-label="Import pins"
                >
                  📤 Import
                </button>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="filter-tabs">
              <button
                className={`filter-tab ${filterType === 'all' ? 'active' : ''}`}
                onClick={() => setFilterType('all')}
                aria-label="Show all pins"
              >
                All
              </button>
              <button
                className={`filter-tab ${filterType === 'future' ? 'active' : ''}`}
                onClick={() => setFilterType('future')}
                aria-label="Show future visit pins"
              >
                Future
              </button>
              <button
                className={`filter-tab ${filterType === 'visited' ? 'active' : ''}`}
                onClick={() => setFilterType('visited')}
                aria-label="Show visited pins"
              >
                Visited
              </button>
              <button
                className={`filter-tab ${filterType === 'favorites' ? 'active' : ''}`}
                onClick={() => setFilterType('favorites')}
                aria-label="Show favorite pins"
              >
                Favorites
              </button>
            </div>

            {filteredPins.length === 0 ? (
              <div className="no-pins">
                <p>
                  {pins.length === 0 
                    ? 'Click on the map to add your first pin!'
                    : 'No pins match your filters.'}
                </p>
              </div>
            ) : (
              <div className="pins-list-items">
                {filteredPins.map(pin => (
                  <div
                    key={pin.id}
                    ref={el => pinCardRefs.current[pin.id] = el}
                  >
                    <PinnedLocationCard
                      pin={pin}
                      onEdit={handleEditPin}
                      onDelete={handleDeletePin}
                      onToggleFavorite={handleToggleFavorite}
                      onViewOnMap={handleViewOnMap}
                      isHighlighted={highlightedPinId === pin.id}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pin Form Modal */}
      <PinFormModal
        isOpen={showPinForm}
        onClose={() => {
          setShowPinForm(false);
          setSelectedPin(null);
          setClickPosition(null);
        }}
        onSave={handleSavePin}
        pin={selectedPin}
        defaultPosition={clickPosition}
      />

      {/* Location Permission Notice */}
      {locationPermission === 'denied' && (
        <div className="location-notice">
          <p>📍 Location access denied. Enable location permissions to see your current position on the map.</p>
        </div>
      )}
    </div>
  );
};

export default MapsPage;
