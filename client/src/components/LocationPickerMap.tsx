import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';

const PH_CENTER: [number, number] = [12.8797, 121.774];

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
    },
  });
  return null;
}

function CenterSync({ coords }: { coords: [number, number] | null }) {
  const map = useMap();

  useEffect(() => {
    if (!coords) return;
    map.setView(coords, Math.max(map.getZoom(), 14), { animate: true });
  }, [map, coords]);

  return null;
}

interface LocationPickerMapProps {
  latitude: number | null;
  longitude: number | null;
  onChange: (lat: number, lng: number) => void;
}

export function LocationPickerMap({ latitude, longitude, onChange }: LocationPickerMapProps) {
  const { theme } = useTheme();
  const hasCoords = latitude !== null && longitude !== null;
  const coords: [number, number] | null = hasCoords ? [latitude, longitude] : null;
  const tileUrl =
    theme === 'dark'
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

  return (
    <div className="h-56 w-full rounded-lg overflow-hidden border hairline relative">
      <MapContainer
        center={coords ?? PH_CENTER}
        zoom={coords ? 14 : 6}
        className="w-full h-full z-0 cursor-crosshair"
        scrollWheelZoom
      >
        <TileLayer
          url={tileUrl}
          attribution="&copy; OpenStreetMap contributors &copy; CARTO"
        />
        <ClickHandler onPick={onChange} />
        <CenterSync coords={coords} />
        {coords && (
          <CircleMarker
            center={coords}
            radius={8}
            pathOptions={{
              color: theme === 'dark' ? '#11141C' : '#FFFFFF',
              weight: 2.5,
              fillColor: theme === 'dark' ? '#F06455' : '#DC4C3E',
              fillOpacity: 1,
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}
