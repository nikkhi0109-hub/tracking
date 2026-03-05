# Wildlife Tracking and Protection System

## Prediction Prompt (Recommended for similar AI-driven projects)
If you wish to use an AI to generate or enhance this system, use the following detailed prompt:

> "Build a premium React dashboard for a 'Wildlife Tracking and Protection System'. 
> 
> **Core Requirement**: Implement a Movement Prediction Algorithm using Dynamic Programming. The algorithm should model a grid where cells have 'attraction' and 'danger' scores. Predict the animal's path for the next N steps by maximizing cumulative attraction while minimizing risk. 
> 
> **Visuals**: Use Leaflet for the map with a Dark/CartoDB layout. Highlight animals with markers and show their 'predicted path' in green. If the path enters a 'danger zone' (like a highway or village), change the path color to red and trigger a persistent warning in an 'Active Alerts' sidebar.
> 
> **Tech Stack**: React, Vite, Leaflet, Lucide-React, and Framer Motion for animations. Style it with a high-end glassmorphism aesthetic (modern dark mode, blurred cards, vibrant greens for safety and oranges for danger)."

## Project Overview
This system provides forest departments with actionable intelligence to prevent human-wildlife conflict.

### Key Features
- **Predictive Analytics**: Uses DP to forecast animal movement up to 5 steps ahead.
- **Dynamic Risk Mapping**: Visualizes danger zones (Highways, Villages) on a real-time map.
- **Interactive Tracking**: Detailed stats and movement history for individual animals.
- **Modern Dashboard**: Responsive and aesthetically pleasing interface.

## Getting Started
```bash
npm install
npm run dev
```
