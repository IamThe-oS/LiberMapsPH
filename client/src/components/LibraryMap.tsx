import { useEffect, useState } from 'react';
import { CircleMarker, MapContainer, TileLayer, Tooltip, useMap } from 'react-leaflet';
import { Layers } from 'lucide-react';
import type { Library } from '../types/library';
import { useTheme } from '../context/ThemeContext';

type BasemapId = 'road' | 'satellite' | 'dark';

const BASEMAPS: Record<
  BasemapId,
  { label: string; url: string; attribution: string; labelsUrl?: string }
> = {
  road: {
    label: 'Road',
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
  },
  satellite: {
    label: 'Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    labelsUrl:
      'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics',
  },
  dark: {
    label: 'Dark',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
  },
};

const PH_CENTER: [number, number] = [12.8797, 121.774];

function MapViewportSync({ selected }: { selected: Library | null }) {
  const map = useMap();

  useEffect(() => {
    if (!selected) return;
    const [lng, lat] = selected.geometry.coordinates;
    map.flyTo([lat, lng], Math.max(map.getZoom(), 11), { duration: 0.6 });
  }, [map, selected]);

  return null;
}

interface LibraryMapProps {
  libraries: Library[];
  selected: Library | null;
  onSelect: (library: Library) => void;
}

export function LibraryMap({ libraries, selected, onSelect }: LibraryMapProps) {
  const { theme } = useTheme();
  const [basemap, setBasemap] = useState<BasemapId>(theme === 'dark' ? 'dark' : 'road');

  // Keep road/dark map synced with theme unless user explicitly chose Satellite.
  useEffect(() => {
    setBasemap((current) => {
      if (current === 'satellite') return current;
      return theme === 'dark' ? 'dark' : 'road';
    });
  }, [theme]);

  const activeLayer = BASEMAPS[basemap];
  const accentColor = theme === 'dark' ? '#3B82F6' : '#1D4ED8';
  const selectedColor = theme === 'dark' ? '#F06455' : '#DC4C3E';

  return (
    <div className="relative w-full h-full">
      <MapContainer
        center={PH_CENTER}
        zoom={6}
        className="w-full h-full z-0"
        scrollWheelZoom
      >
        <TileLayer url={activeLayer.url} attribution={activeLayer.attribution} />
        {activeLayer.labelsUrl && <TileLayer url={activeLayer.labelsUrl} opacity={0.85} />}

        <MapViewportSync selected={selected} />

        {libraries.map((library) => {
          const [lng, lat] = library.geometry.coordinates;
          const isSelected = selected?.id === library.id;
          return (
            <CircleMarker
              key={library.id}
              center={[lat, lng]}
              radius={isSelected ? 10 : 7}
              pathOptions={{
                color: theme === 'dark' ? '#11141C' : '#FFFFFF',
                weight: 2.5,
                fillColor: isSelected ? selectedColor : accentColor,
                fillOpacity: 1,
              }}
              eventHandlers={{
                click: () => onSelect(library),
              }}
            >
              <Tooltip direction="top" offset={[0, -8]}>
                <div className="text-xs font-medium">{library.name}</div>
                <div className="text-[11px] opacity-75">
                  {library.type} · {library.openNow ? 'Open' : 'Closed'}
                </div>
              </Tooltip>
            </CircleMarker>
          );
        })}
      </MapContainer>

      {/* Built-in Road / Satellite / Dark Layer Switcher */}
      <div
        className="absolute bottom-4 left-4 z-[400] flex items-center gap-1 p-1 rounded-lg border hairline bg-surface shadow-float"
        role="group"
        aria-label="Map style"
      >
        <span className="px-1.5 text-ink-3" aria-hidden="true">
          <Layers size={14} strokeWidth={1.5} />
        </span>
        {(Object.keys(BASEMAPS) as BasemapId[]).map((id) => {
          const active = basemap === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setBasemap(id)}
              className={`px-2.5 h-7 rounded-md text-xs font-medium transition-colors ${
                active ? 'bg-raised text-ink' : 'text-ink-3 hover:text-ink-2'
              }`}
            >
              {BASEMAPS[id].label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
