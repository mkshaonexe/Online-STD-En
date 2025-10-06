import React from 'react';
import { ComposableMap, Geographies, Geography, Marker } from 'react-simple-maps';

// A small world-110m.json topojson file can be used for production, but we'll use a public URL for demo
const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json";

// Generate random dots for demo (simulate user locations)
const generateRandomMarkers = (count: number) => {
  const markers = [];
  for (let i = 0; i < count; i++) {
    // Longitude: -180 to 180, Latitude: -60 to 80 (avoid poles)
    const longitude = Math.random() * 360 - 180;
    const latitude = Math.random() * 140 - 60;
    markers.push({ coordinates: [longitude, latitude] });
  }
  return markers;
};

const markers = generateRandomMarkers(400); // Adjust for density

export default function WorldMapDots() {
  return (
    <div style={{ width: '100%', height: 300 }}>
      <ComposableMap
        projection="geoMercator"
        width={700}
        height={300}
        style={{ width: '100%', height: '100%' }}
      >
        <Geographies geography={geoUrl}>
          {({ geographies }) =>
            geographies.map((geo) => (
              <Geography
                key={geo.rsmKey}
                geography={geo}
                fill="#f3f4f6"
                stroke="#e5e7eb"
                style={{ default: { outline: 'none' }, hover: { outline: 'none' }, pressed: { outline: 'none' } }}
              />
            ))
          }
        </Geographies>
        {markers.map((marker, i) => (
          <Marker key={i} coordinates={marker.coordinates}>
            <circle
              r={2.2 + Math.sin(Date.now() / 400 + i) * 0.8}
              fill="#10b981"
              fillOpacity={0.8}
            >
              <animate
                attributeName="r"
                values="2;3;2"
                dur="1.2s"
                repeatCount="indefinite"
                begin={`${(i % 20) * 0.1}s`}
              />
            </circle>
          </Marker>
        ))}
      </ComposableMap>
    </div>
  );
} 