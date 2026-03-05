import React, { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Shield, AlertTriangle, Activity, Map as MapIcon, Compass, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { predictPath, checkRisk } from '../logic/dpAlgorithm';

// Fix Leaflet icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// --- Constants & Simulation Data ---
const GRID_SIZE = 20;
const STEP_COUNT = 5;
const UPDATE_INTERVAL = 3000;

// Helper to generate coordinates from grid index
const gridToLatLng = (r, c) => [12.97 + r * 0.005, 77.59 + c * 0.005];

const generateGrid = () => {
    const grid = [];
    for (let r = 0; r < GRID_SIZE; r++) {
        const row = [];
        for (let c = 0; c < GRID_SIZE; c++) {
            // Create a danger zone in the middle (e.g., a highway)
            const isHighway = r === 10 || c === 10;
            const isVillage = (r > 15 && c > 15);

            row.push({
                attraction: Math.random(),
                danger: isHighway ? 0.9 : (isVillage ? 0.7 : 0.1),
                type: isHighway ? 'highway' : (isVillage ? 'village' : 'forest')
            });
        }
        grid.push(row);
    }
    return grid;
};

const ANIMALS_INITIAL = [
    { id: 1, name: 'T1 - Bengal Tiger', pos: { r: 5, c: 5 }, species: 'Tiger', history: [] },
    { id: 2, name: 'E4 - Asian Elephant', pos: { r: 12, c: 2 }, species: 'Elephant', history: [] },
    { id: 3, name: 'L2 - Indian Leopard', pos: { r: 2, c: 15 }, species: 'Leopard', history: [] },
];

// --- Components ---

const MapController = ({ center }) => {
    const map = useMap();
    useEffect(() => {
        if (center) map.setView(center, 13);
    }, [center, map]);
    return null;
};

export default function Dashboard() {
    const [grid] = useState(generateGrid());
    const [animals, setAnimals] = useState(ANIMALS_INITIAL);
    const [selectedAnimalId, setSelectedAnimalId] = useState(1);
    const [time, setTime] = useState(0);

    // Simulation Logic
    useEffect(() => {
        const interval = setInterval(() => {
            setAnimals(prev => prev.map(animal => {
                // Simple random movement for simulation
                const dr = Math.floor(Math.random() * 3) - 1;
                const dc = Math.floor(Math.random() * 3) - 1;
                const nr = Math.max(0, Math.min(GRID_SIZE - 1, animal.pos.r + dr));
                const nc = Math.max(0, Math.min(GRID_SIZE - 1, animal.pos.c + dc));

                return {
                    ...animal,
                    pos: { r: nr, c: nc },
                    history: [...animal.history.slice(-10), { r: nr, c: nc }]
                };
            }));
            setTime(t => t + 1);
        }, UPDATE_INTERVAL);
        return () => clearInterval(interval);
    }, []);

    // Prediction Logic
    const predictions = useMemo(() => {
        return animals.map(animal => {
            const bestPath = predictPath(grid, animal.pos, STEP_COUNT);
            const isHighRisk = checkRisk(bestPath.path, grid, 0.6);
            return { animalId: animal.id, path: bestPath.path, isHighRisk };
        });
    }, [animals, grid]);

    const selectedAnimal = animals.find(a => a.id === selectedAnimalId);
    const selectedPrediction = predictions.find(p => p.animalId === selectedAnimalId);
    const activeAlerts = predictions.filter(p => p.isHighRisk);

    return (
        <div className="dashboard-container">
            <header>
                <div className="title-group">
                    <Shield size={32} className="logo-icon" />
                    <div>
                        <h1>Guardians of the Wild</h1>
                        <p style={{ fontSize: '0.8rem', opacity: 0.7 }}>Wildlife Tracking & Protection System</p>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '2rem' }}>
                    <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>SYSTEM STATUS</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#4e9a46' }}>
                            <Activity size={16} />
                            <span style={{ fontWeight: 600 }}>OPERATIONAL</span>
                        </div>
                    </div>
                </div>
            </header>

            <aside className="sidebar">
                <div className="card">
                    <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Activity size={18} /> Active Alerts
                    </h3>
                    <AnimatePresence>
                        {activeAlerts.length > 0 ? (
                            activeAlerts.map(alert => {
                                const animal = animals.find(a => a.id === alert.animalId);
                                return (
                                    <motion.div
                                        key={alert.animalId}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        className="card alert-card"
                                        style={{ marginBottom: '0.5rem', cursor: 'pointer' }}
                                        onClick={() => setSelectedAnimalId(animal.id)}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ fontWeight: 600 }}>{animal.name}</span>
                                            <AlertTriangle size={16} color="#e07a5f" />
                                        </div>
                                        <p style={{ fontSize: '0.8rem', opacity: 0.8, marginTop: '4px' }}>
                                            Entering High Risk Zone (Predicted)
                                        </p>
                                    </motion.div>
                                );
                            })
                        ) : (
                            <p style={{ fontSize: '0.8rem', opacity: 0.5, textAlign: 'center' }}>No immediate threats detected</p>
                        )}
                    </AnimatePresence>
                </div>

                <div className="card">
                    <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Compass size={18} /> Tracked Animals
                    </h3>
                    {animals.map(animal => {
                        const pred = predictions.find(p => p.animalId === animal.id);
                        return (
                            <div
                                key={animal.id}
                                className="animal-item card"
                                style={{
                                    marginBottom: '0.5rem',
                                    border: selectedAnimalId === animal.id ? '1px solid var(--primary-light)' : '1px solid transparent',
                                    background: selectedAnimalId === animal.id ? 'rgba(78, 154, 70, 0.1)' : ''
                                }}
                                onClick={() => setSelectedAnimalId(animal.id)}
                            >
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontWeight: 600 }}>{animal.name}</span>
                                        <span className={`status-badge ${pred.isHighRisk ? 'status-danger' : 'status-safe'}`}>
                                            {pred.isHighRisk ? 'Risk' : 'Safe'}
                                        </span>
                                    </div>
                                    <div className="risk-level-bar">
                                        <div
                                            className="risk-level-fill"
                                            style={{
                                                width: `${pred.isHighRisk ? 90 : 20}%`,
                                                backgroundColor: pred.isHighRisk ? '#e07a5f' : '#4e9a46'
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {selectedAnimal && (
                    <motion.div
                        className="card"
                        key={selectedAnimal.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <h3 style={{ marginBottom: '0.5rem' }}>Details: {selectedAnimal.name}</h3>
                        <p style={{ fontSize: '0.85rem' }}>Species: {selectedAnimal.species}</p>
                        <p style={{ fontSize: '0.85rem' }}>Last Coordinates: [{selectedAnimal.pos.r}, {selectedAnimal.pos.c}]</p>
                        <div style={{ marginTop: '1rem', padding: '0.5rem', background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
                            <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>DP Prediction Insight</p>
                            <p style={{ fontSize: '0.8rem', marginTop: '4px' }}>
                                Highest attraction path found. Estimated movement towards
                                {grid[selectedPrediction.path[STEP_COUNT].r][selectedPrediction.path[STEP_COUNT].c].type}.
                            </p>
                        </div>
                    </motion.div>
                )}
            </aside>

            <main className="map-container">
                <MapContainer
                    center={gridToLatLng(10, 10)}
                    zoom={13}
                    scrollWheelZoom={true}
                    style={{ height: '100%', width: '100%' }}
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    />

                    <MapController center={selectedAnimal ? gridToLatLng(selectedAnimal.pos.r, selectedAnimal.pos.c) : null} />

                    {/* Render Danger Zones (Grid visualization) */}
                    {grid.map((row, r) => row.map((cell, c) => {
                        if (cell.danger > 0.5) {
                            return (
                                <Circle
                                    key={`danger-${r}-${c}`}
                                    center={gridToLatLng(r, c)}
                                    radius={250}
                                    pathOptions={{
                                        fillColor: cell.type === 'highway' ? '#ef4444' : '#f59e0b',
                                        fillOpacity: 0.1,
                                        color: 'transparent'
                                    }}
                                />
                            );
                        }
                        return null;
                    }))}

                    {/* Render Animals */}
                    {animals.map(animal => {
                        const pred = predictions.find(p => p.animalId === animal.id);
                        const isSelected = selectedAnimalId === animal.id;

                        return (
                            <React.Fragment key={animal.id}>
                                <Marker position={gridToLatLng(animal.pos.r, animal.pos.c)}>
                                    <Popup>
                                        <strong>{animal.name}</strong><br />
                                        Status: {pred.isHighRisk ? 'RISK' : 'SAFE'}
                                    </Popup>
                                </Marker>

                                {/* Historical Path */}
                                {isSelected && (
                                    <Polyline
                                        positions={animal.history.map(p => gridToLatLng(p.r, p.c))}
                                        pathOptions={{ color: '#94a3b8', weight: 2, dashArray: '5, 10' }}
                                    />
                                )}

                                {/* Predicted Path */}
                                {isSelected && (
                                    <Polyline
                                        positions={pred.path.map(p => gridToLatLng(p.r, p.c))}
                                        pathOptions={{
                                            color: pred.isHighRisk ? '#e07a5f' : '#4e9a46',
                                            weight: 4,
                                            opacity: 0.7
                                        }}
                                    />
                                )}
                            </React.Fragment>
                        );
                    })}
                </MapContainer>

                <div style={{ position: 'absolute', bottom: '20px', right: '20px', zIndex: 1000 }}>
                    <div className="card" style={{ background: 'rgba(15, 23, 42, 0.9)', backdropFilter: 'blur(10px)' }}>
                        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                <div style={{ width: 12, height: 12, background: '#ef4444', borderRadius: '50%', opacity: 0.3 }} /> Highway
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                <div style={{ width: 12, height: 12, background: '#f59e0b', borderRadius: '50%', opacity: 0.3 }} /> Village
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                <div style={{ width: 20, height: 4, background: '#4e9a46' }} /> Predicted Path
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
