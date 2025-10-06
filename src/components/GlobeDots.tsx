import React, { useRef, useEffect } from 'react';
import Globe from 'react-globe.gl';
import { useTheme } from '@/contexts/ThemeContext';

// Define the type for a point
interface Point {
  lat: number;
  lng: number;
  size: number;
}

// Generate random lat/lon points for demo
const generateRandomPoints = (count: number): Point[] => {
  const points: Point[] = [];
  for (let i = 0; i < count; i++) {
    const lat = Math.random() * 180 - 90; // -90 to 90
    const lng = Math.random() * 360 - 180; // -180 to 180
    points.push({ lat, lng, size: Math.random() * 0.5 + 0.5 });
  }
  return points;
};

const pointsData: Point[] = generateRandomPoints(400);

export default function GlobeDots() {
  const globeEl = useRef<any>();
  const { theme } = useTheme();

  useEffect(() => {
    // Auto-rotate
    if (globeEl.current) {
      globeEl.current.controls().autoRotate = true;
      globeEl.current.controls().autoRotateSpeed = 0.7;
    }
  }, []);

  // Choose globe image and background based on theme
  const isDark = ["dark", "ash", "orange", "blue", "green"].includes(theme);
  const globeImageUrl = isDark
    ? "//unpkg.com/three-globe/example/img/earth-dark.jpg"
    : "//unpkg.com/three-globe/example/img/earth-blue-marble.jpg";
  const backgroundColor = isDark ? "#18181b" : "#f3f4f6";

  return (
    <div style={{ width: '100%', height: 300 }}>
      <Globe
        ref={globeEl}
        width={700}
        height={300}
        globeImageUrl={globeImageUrl}
        backgroundColor={backgroundColor}
        pointsData={pointsData}
        pointLat={(d: Point) => d.lat}
        pointLng={(d: Point) => d.lng}
        pointColor={() => '#ff9900'}
        pointAltitude={() => 0.01}
        pointRadius={(d: Point) => d.size * 0.7}
        pointResolution={8}
        atmosphereColor="#ff9900"
        atmosphereAltitude={0.12}
        showGlobe={true}
        showAtmosphere={true}
      />
    </div>
  );
} 