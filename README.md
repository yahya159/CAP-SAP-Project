# Player Tracker

A full-stack application built with SAP CAP (Cloud Application Programming) backend and React frontend for managing players and tracking their scores.

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm

### Installation

```bash
# Install root dependencies
npm install

# Install frontend dependencies
npm --prefix app-react install
```

### Development

Start both backend and frontend with a single command:

```bash
npm run dev
```

This will:
- Start the CAP backend on `http://localhost:4004`
- Start the React frontend on `http://localhost:5173`

**Individual commands:**
- Backend only: `npm start` (runs on port 4004)
- Frontend only: `npm --prefix app-react run dev`

### Building

```bash
# Build frontend for production
npm --prefix app-react run build

# Preview production build
npm --prefix app-react run preview
```

## 📁 Project Structure

```
player/
├── db/                      # Database schema and migrations
│   └── schema.cds          # Entity definitions
├── srv/                     # Backend services
│   └── player-service.cds  # Service definitions
├── app-react/              # React frontend
│   ├── src/
│   │   ├── App.tsx        # Main component
│   │   └── App.css        # Styling
│   └── vite.config.ts     # Vite configuration with proxy
├── package.json            # Root package (backend + concurrently)
└── db.sqlite               # SQLite database (auto-created)
```

## 🛠️ Tech Stack

### Backend
- **SAP CAP (Cloud Application Programming)** - Enterprise application framework
- **Node.js** - Server runtime
- **SQLite** - Database

### Frontend
- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool & dev server
- **OData** - API query protocol

## 📝 API Endpoints

All backend services are available at: `http://localhost:4004/odata/v4/player/`

### Entities
- `Players` - Player management (CRUD)
- `Scores` - Score tracking
- `PlayerTotals` - Aggregated player statistics

### Example Requests

```bash
# Get all players
curl http://localhost:4004/odata/v4/player/Players

# Get player with specific fields
curl "http://localhost:4004/odata/v4/player/Players?\$select=ID,name"

# Get total points for players
curl http://localhost:4004/odata/v4/player/PlayerTotals
```

## 🔧 Configuration

### Backend (.cds files)
- `db/schema.cds` - Entity definitions
- `srv/player-service.cds` - Service projections

### Frontend (Vite)
The frontend proxies API requests to the backend:
```
/odata → http://localhost:4004
```

See `app-react/vite.config.ts` for proxy configuration.

## 🐛 Troubleshooting

### "CSRF token not returned" error
- Ensure CAP backend is running: `npm start`
- Check backend is accessible at `http://localhost:4004`
- Clear browser cache and try again

### Port already in use
- Port 4004 (backend): `netstat -ano | findstr :4004` to find process
- Port 5173 (frontend): Check if another dev server is running

### Database reset
Delete `db.sqlite`, `db.sqlite-shm`, and `db.sqlite-wal` files to reset the database.

## 📦 Dependencies

### Backend
- `@sap/cds` - CAP framework
- `@cap-js/sqlite` - SQLite support

### Frontend
- `react` - UI library
- `typescript` - Type checking
- `vite` - Build tool
- `concurrently` - Run multiple scripts

## 🎨 Features

- ✅ Create, read, and delete players
- ✅ Add and track scores
- ✅ Player selection with radio buttons
- ✅ Real-time error handling
- ✅ Loading states for async operations
- ✅ Responsive design (mobile-first)
- ✅ OData v4 integration
- ✅ CSRF token handling

## 📄 License

ISC

---

**Built with ❤️ using SAP CAP and React**
