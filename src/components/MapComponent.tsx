import React, { useEffect, useRef } from 'react';
import { LandRecord } from '../types';

interface MapComponentProps {
  properties: LandRecord[];
  selectedProperty: LandRecord | null;
  onSelectProperty?: (property: LandRecord) => void;
  height?: string;
  zoomLevel?: number;
}

export default function MapComponent({ 
  properties, 
  selectedProperty, 
  onSelectProperty,
  height = "380px",
  zoomLevel
}: MapComponentProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const polygonsRef = useRef<any[]>([]);

  useEffect(() => {
    // Ensure Leaflet global 'L' is available
    const L = (window as any).L;
    if (!L || !mapContainerRef.current) return;

    // Clean up existing map instance if any
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    // Determine initial center
    // If a property is selected, center on it; otherwise general center of India
    let centerLat = 24.5;
    let centerLng = 80.0;
    let initialZoom = 5;

    if (selectedProperty) {
      centerLat = selectedProperty.latitude;
      centerLng = selectedProperty.longitude;
      initialZoom = zoomLevel || 15;
    } else if (properties.length > 0) {
      // average of properties
      const sumLat = properties.reduce((acc, p) => acc + p.latitude, 0);
      const sumLng = properties.reduce((acc, p) => acc + p.longitude, 0);
      centerLat = sumLat / properties.length;
      centerLng = sumLng / properties.length;
      initialZoom = properties.length === 1 ? 14 : 6;
    }

    // Initialize map
    const map = L.map(mapContainerRef.current, {
      zoomControl: true,
      scrollWheelZoom: true,
      attributionControl: false
    }).setView([centerLat, centerLng], initialZoom);

    mapInstanceRef.current = map;

    // Add high-end premium map tiles
    // Dark mode styled map fits our dark, sophisticated palette beautifully!
    // CartoDB Dark Matter is perfect for custom dark government portals
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 20
    }).addTo(map);

    // Render properties as markers AND boundary polygons
    markersRef.current = [];
    polygonsRef.current = [];

    properties.forEach(prop => {
      // 1. Draw boundary polygon
      if (prop.boundaryCoordinates && prop.boundaryCoordinates.length > 0) {
        // Red color if disputed, orange/gold if mutation pending, gold/emerald if verified
        const polyColor = prop.status === 'DISPUTED' ? '#EF4444' : 
                         prop.status === 'MUTATION_PENDING' ? '#F59E0B' : 
                         prop.status === 'LOCKED' ? '#64748B' : '#C5A059';

        const polygon = L.polygon(prop.boundaryCoordinates, {
          color: polyColor,
          fillColor: polyColor,
          fillOpacity: 0.25,
          weight: selectedProperty?.id === prop.id ? 3 : 1.5,
          dashArray: prop.status === 'MUTATION_PENDING' ? '5, 5' : undefined
        }).addTo(map);

        // Bind interactive popup
        const popupContent = `
          <div style="color: #F1F1F1; background-color: #141415; padding: 4px; font-size: 11px;">
            <strong style="font-family: serif; font-size: 13px; color: #C5A059; display: block; margin-bottom: 2px;">
              Plot Khasra ${prop.khasraNo}
            </strong>
            <div style="font-family: monospace; font-size: 9px; color: #888888; margin-bottom: 6px;">ID: ${prop.id}</div>
            <div style="margin-bottom: 2px;"><strong>Owner:</strong> ${prop.ownerName}</div>
            <div style="margin-bottom: 2px;"><strong>Area:</strong> ${prop.areaSqMtr.toLocaleString()} m²</div>
            <div style="margin-bottom: 4px;"><strong>Location:</strong> ${prop.village}, ${prop.district} (${prop.state})</div>
            <div style="display: flex; align-items: center; gap: 4px; margin-top: 4px; padding-top: 4px; border-top: 1px solid #2A2A2A;">
              <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background-color: ${
                prop.status === 'VERIFIED' ? '#10B981' : 
                prop.status === 'DISPUTED' ? '#EF4444' : 
                prop.status === 'MUTATION_PENDING' ? '#F59E0B' : '#64748B'
              };"></span>
              <span style="font-weight: bold; text-transform: uppercase; font-size: 9px;">${prop.status.replace('_', ' ')}</span>
            </div>
          </div>
        `;

        polygon.bindPopup(popupContent, {
          className: 'custom-leaflet-popup'
        });

        // Polygon click behavior
        polygon.on('click', () => {
          if (onSelectProperty) {
            onSelectProperty(prop);
          }
        });

        polygonsRef.current.push({ id: prop.id, el: polygon });
      }

      // 2. Custom Gold/Sovereign Circular Marker pin for exact center
      const markerColor = prop.status === 'DISPUTED' ? '#EF4444' : 
                         prop.status === 'MUTATION_PENDING' ? '#F59E0B' : '#C5A059';

      const circleMarker = L.circleMarker([prop.latitude, prop.longitude], {
        radius: selectedProperty?.id === prop.id ? 8 : 5,
        color: markerColor,
        fillColor: markerColor,
        fillOpacity: 0.85,
        weight: selectedProperty?.id === prop.id ? 3 : 1
      }).addTo(map);

      circleMarker.on('click', () => {
        if (onSelectProperty) {
          onSelectProperty(prop);
        }
      });

      markersRef.current.push({ id: prop.id, el: circleMarker });
    });

    // Handle flying to selected property
    if (selectedProperty) {
      const selectedPoly = polygonsRef.current.find(p => p.id === selectedProperty.id);
      if (selectedPoly) {
        selectedPoly.el.openPopup();
      }
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [properties, selectedProperty, zoomLevel]);

  // Handle flyTo when selectedProperty changes independently
  useEffect(() => {
    const L = (window as any).L;
    if (!L || !mapInstanceRef.current || !selectedProperty) return;

    mapInstanceRef.current.setView(
      [selectedProperty.latitude, selectedProperty.longitude], 
      zoomLevel || 15,
      { animate: true, duration: 1.2 }
    );

    // Find and open popup of the selected polygon
    const selectedPoly = polygonsRef.current.find(p => p.id === selectedProperty.id);
    if (selectedPoly) {
      selectedPoly.el.openPopup();
    }
  }, [selectedProperty, zoomLevel]);

  const isLAvailable = !!(window as any).L;

  return (
    <div className="relative rounded-2xl overflow-hidden border border-[#2A2A2A] shadow-md bg-[#141415]">
      {/* Dynamic Status Overlay in Map Corner */}
      <div className="absolute top-3 right-3 z-40 bg-[#141415]/90 border border-[#2A2A2A] rounded-lg px-3 py-1.5 backdrop-blur-md text-[10px] font-mono text-[#888888] flex items-center gap-1.5 shadow-sm">
        <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059] animate-pulse"></span>
        GIS CONSENSUS GEOMETRY ACTIVE
      </div>

      {!isLAvailable ? (
        <div className="flex flex-col items-center justify-center bg-[#141415] text-slate-400" style={{ height }}>
          <svg className="animate-spin h-8 w-8 text-[#C5A059] mb-3" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-sm font-sans">Connecting to ISRO/OSM GIS Satellite Servers...</span>
        </div>
      ) : (
        <div ref={mapContainerRef} style={{ height, width: "100%" }} />
      )}
    </div>
  );
}
