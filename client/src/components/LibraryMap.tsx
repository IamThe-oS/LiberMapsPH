import { useEffect, useState } from 'react';
import L from 'leaflet';
import 'leaflet.markercluster';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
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

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function MapViewportSync({ selected }: { selected: Library | null }) {
  const map = useMap();

  useEffect(() => {
    if (!selected) return;
    const [lng, lat] = selected.geometry.coordinates;
    map.flyTo([lat, lng], Math.max(map.getZoom(), 11), { duration: 0.6 });
  }, [map, selected]);

  return null;
}

function ClusterLayer({
  libraries,
  selected,
  theme,
  onSelect,
}: {
  libraries: Library[];
  selected: Library | null;
  theme: 'light' | 'dark';
  onSelect: (library: Library) => void;
}) {
  const map = useMap();

  useEffect(() => {
    const accentColor = theme === 'dark' ? '#3B82F6' : '#1D4ED8';
    const selectedColor = theme === 'dark' ? '#F06455' : '#DC4C3E';
    const strokeColor = theme === 'dark' ? '#11141C' : '#FFFFFF';

    const clusterGroup = L.markerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 42,
      spiderfyOnMaxZoom: true,
      iconCreateFunction(cluster) {
        const count = cluster.getChildCount();
        return L.divIcon({
          html: `<span>${count}</span>`,
          className: 'libermaps-cluster',
          iconSize: L.point(38, 38),
        });
      },
    });

    for (const library of libraries) {
      const [lng, lat] = library.geometry.coordinates;
      const isSelected = selected?.id === library.id;
      const size = isSelected ? 20 : 14;
      const fill = isSelected ? selectedColor : accentColor;

      const marker = L.marker([lat, lng], {
        icon: L.divIcon({
          className: '',
          html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${fill};border:2.5px solid ${strokeColor};box-shadow:0 2px 6px rgba(0,0,0,0.22);"></div>`,
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
        }),
      });

      marker.bindTooltip(
        `<div style="font-size:12px;font-weight:500;">${escapeHtml(library.name)}</div>` +
          `<div style="font-size:11px;opacity:0.75;">${escapeHtml(library.type)} · ${
            library.openNow ? 'Open' : 'Closed'
          }</div>`,
        { direction: 'top', offset: [0, -8] }
      );

      marker.on('click', () => onSelect(library));
      clusterGroup.addLayer(marker);
    }

    map.addLayer(clusterGroup);
    return () => {
      map.removeLayer(clusterGroup);
    };
  }, [map, libraries, selected, theme, onSelect]);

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
        <ClusterLayer libraries={libraries} selected={selected} theme={theme} onSelect={onSelect} />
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
