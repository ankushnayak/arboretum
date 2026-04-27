'use client'

import { useEffect } from 'react'
import L from 'leaflet'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'

import 'leaflet/dist/leaflet.css'

type MapPickerInnerProps = {
  latitude: number
  longitude: number
  onChange: (latitude: number, longitude: number) => void
}

const icon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

function Recenter({ latitude, longitude }: { latitude: number; longitude: number }) {
  const map = useMap()

  useEffect(() => {
    map.setView([latitude, longitude], Math.max(map.getZoom(), 16), { animate: true })
  }, [latitude, longitude, map])

  return null
}

function ClickHandler({
  onChange,
}: {
  onChange: (latitude: number, longitude: number) => void
}) {
  useMapEvents({
    click(event) {
      onChange(event.latlng.lat, event.latlng.lng)
    },
  })

  return null
}

export default function MapPickerInner({
  latitude,
  longitude,
  onChange,
}: MapPickerInnerProps) {
  return (
    <div className="map-card h-[320px]">
      <MapContainer center={[latitude, longitude]} zoom={17} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker
          draggable
          icon={icon}
          position={[latitude, longitude]}
          eventHandlers={{
            dragend(event) {
              const target = event.target
              const markerPosition = target.getLatLng()
              onChange(markerPosition.lat, markerPosition.lng)
            },
          }}
        />
        <Recenter latitude={latitude} longitude={longitude} />
        <ClickHandler onChange={onChange} />
      </MapContainer>
    </div>
  )
}
