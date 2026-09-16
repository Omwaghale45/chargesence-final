// @ts-nocheck
import { useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet'
import { MOCK_DB } from '../data/mock-db'
import { MapPin, Plug, Zap, Info, Building2, User } from 'lucide-react'
import * as L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useAuth } from '../context/AuthContext'

try {
  if (L && L.Icon && L.Icon.Default && L.Icon.Default.prototype) {
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    })
  }
} catch (e) {
  console.warn('Leaflet default icon paths override failed:', e);
}

const createCustomIcon = (color: string, size = 14, isOwned = false) => {
  return L.divIcon({
    className: 'custom-icon-div',
    html: `<div style="background-color: ${color}; width: ${size}px; height: ${size}px; border-radius: 50%; border: ${isOwned ? '3px' : '2px'} solid white; box-shadow: 0 0 ${isOwned ? '14px #7c3aed' : '8px ' + color + '99'};">
            ${isOwned ? '<div style="position: absolute; inset: -5px; border-radius: 50%; border: 2px dashed #7c3aed; animation: spin 4s linear infinite;"></div>' : ''}
          </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2]
  })
}

const userLocationIcon = L.divIcon({
  className: 'user-pin-div',
  html: `<div style="background-color: #2563eb; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 15px rgba(37,99,235,0.6);">
          <div style="position: absolute; inset: -5px; border-radius: 50%; background-color: rgba(37,99,235,0.3); animation: ping 1.5s infinite;"></div>
         </div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8]
})

const colors = {
  station: '#7c3aed',
  myStation: '#db2777',
  proposal: '#059669',
  hotspot: '#d97706',
}

export default function MapViewer() {
  const { user, role, userLocation, managedStations } = useAuth()
  const { stations, proposals, hotspots } = MOCK_DB
  const isManager = role === 'station_manager'
  const isUser = role === 'user'

  const [layers, setLayers] = useState({
    stations: true,
    myStationsOnly: false,
    proposals: !isUser,
    hotspots: false,
    coverage: true,
  })

  const center: [number, number] = isUser && userLocation?.lat 
    ? [userLocation.lat, userLocation.lng] 
    : [22.7196, 75.8577]

  const displayedStations = layers.myStationsOnly && isManager
    ? managedStations
    : stations

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col gap-4 bg-white text-slate-900">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight font-space">Spatial Infrastructure Map</h1>
            {isManager && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 font-bold flex items-center gap-1">
                <Building2 size={11} /> {managedStations.length} Owned Stations
              </span>
            )}
          </div>
          <p className="text-slate-600 text-xs mt-0.5">
            {isManager
              ? 'Visualize your owned Indore stations, approved proposals, and grid feeder rings.'
              : 'Interactive GIS visualization of existing chargers, AI proposals, and demand hotspots.'}
          </p>
        </div>

        {/* Layer Controls */}
        <div className="flex flex-wrap items-center gap-3 p-2 bg-slate-50 border border-slate-200 rounded-2xl text-xs shadow-sm">
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 font-semibold text-[11px]">
            <input
              type="checkbox"
              checked={layers.stations}
              onChange={e => setLayers(l => ({ ...l, stations: e.target.checked }))}
              className="accent-purple-600"
            />
            <span>All Chargers</span>
          </label>

          {isManager && (
            <label className="flex items-center gap-1.5 cursor-pointer text-pink-700 font-bold text-[11px]">
              <input
                type="checkbox"
                checked={layers.myStationsOnly}
                onChange={e => setLayers(l => ({ ...l, myStationsOnly: e.target.checked }))}
                className="accent-pink-600"
              />
              <span>⭐ My Stations Only</span>
            </label>
          )}

          {!isUser && (
            <label className="flex items-center gap-1.5 cursor-pointer text-emerald-700 font-bold text-[11px]">
              <input
                type="checkbox"
                checked={layers.proposals}
                onChange={e => setLayers(l => ({ ...l, proposals: e.target.checked }))}
                className="accent-emerald-600"
              />
              <span>Proposals</span>
            </label>
          )}

          <label className="flex items-center gap-1.5 cursor-pointer text-amber-700 font-bold text-[11px]">
            <input
              type="checkbox"
              checked={layers.hotspots}
              onChange={e => setLayers(l => ({ ...l, hotspots: e.target.checked }))}
              className="accent-amber-500"
            />
            <span>Hotspots</span>
          </label>

          <label className="flex items-center gap-1.5 cursor-pointer text-blue-700 font-semibold text-[11px]">
            <input
              type="checkbox"
              checked={layers.coverage}
              onChange={e => setLayers(l => ({ ...l, coverage: e.target.checked }))}
              className="accent-blue-600"
            />
            <span>1km Coverage</span>
          </label>
        </div>
      </div>

      {/* Map Canvas */}
      <div className="flex-1 rounded-3xl overflow-hidden border border-slate-200 relative shadow-sm">
        <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {displayedStations.map(s => {
            const isOwned = isManager && managedStations.some(ms => ms.id === s.id)
            const markerColor = isOwned ? colors.myStation : colors.station

            return (
              <Marker
                key={`stn-${s.id}`}
                position={[s.lat, s.lng]}
                icon={createCustomIcon(markerColor, isOwned ? 18 : 12, isOwned)}
              >
                <Popup>
                  <div className="p-1 min-w-[160px]">
                    <span className="text-[10px] font-bold text-purple-700 block uppercase">
                      {isOwned ? '⭐ Your Managed Hub' : 'Operational EV Station'}
                    </span>
                    <h4 className="font-bold text-slate-900 text-xs">{s.name}</h4>
                    <p className="text-[10px] text-slate-500">{s.operator}</p>
                    <div className="mt-2 pt-2 border-t border-slate-200 text-[10px] space-y-0.5">
                      <div>Ports: <strong className="text-slate-900">{s.portCount} Active</strong></div>
                      <div>Daily Energy: <strong className="text-emerald-700">{s.dailyEnergyKwh} kWh</strong></div>
                    </div>
                  </div>
                </Popup>

                {layers.coverage && (
                  <Circle
                    center={[s.lat, s.lng]}
                    radius={1000}
                    pathOptions={{ color: markerColor, fillColor: markerColor, fillOpacity: 0.05, weight: 1 }}
                  />
                )}
              </Marker>
            )
          })}

          {layers.proposals && proposals.map(p => (
            <Marker
              key={`prop-${p.id}`}
              position={[p.pincode.lat, p.pincode.lng]}
              icon={createCustomIcon(colors.proposal, 14)}
            >
              <Popup>
                <div className="p-1 min-w-[160px]">
                  <span className="text-[10px] font-bold text-emerald-700 block uppercase">Discom Proposed Site</span>
                  <h4 className="font-bold text-slate-900 text-xs">{p.pincode.area}</h4>
                  <div className="mt-2 pt-2 border-t border-slate-200 text-[10px] space-y-0.5">
                    <div>Recommended Ports: <strong className="text-slate-900">{p.recommendedPorts}</strong></div>
                    <div>Site Score: <strong className="text-emerald-700">{(p.siteScore * 100).toFixed(0)}%</strong></div>
                    <div>Payback: <strong className="text-slate-900">{p.paybackMonths} months</strong></div>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Legend Overlay */}
        <div className="absolute bottom-4 left-4 z-[400] bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs text-slate-700 flex flex-wrap items-center gap-4 shadow-md font-semibold">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-purple-600" /> Operational Hubs</span>
          {isManager && (
            <span className="flex items-center gap-1.5 font-bold text-pink-700"><span className="w-2.5 h-2.5 rounded-full bg-pink-600" /> My Stations</span>
          )}
          {!isUser && (
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> Discom Proposals</span>
          )}
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Demand Hotspots</span>
        </div>
      </div>
    </div>
  )
}
