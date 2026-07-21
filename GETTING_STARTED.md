# Getting Started with Flash Deck

This guide shows how to run Flash Deck locally. The application is not running
until you start the database, backend, and frontend services below.

Prerequisites: Node.js 20.19+ (or 22.12+), Python 3.9+, npm, and Docker Compose.

## Start the Application

### 1. Start PostgreSQL

From the project root:

```bash
docker compose up -d
```

PostgreSQL will run on port 5432 with a persistent Docker volume.

### 2. Start the Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The backend API will be available at:
- API: [http://localhost:8000](http://localhost:8000)
- Swagger UI: [http://localhost:8000/docs](http://localhost:8000/docs)
- Health check: [http://localhost:8000/health](http://localhost:8000/health)

### 3. Start the Frontend

Open a new terminal:

```bash
cd frontend
npm ci
npm run dev
```

The frontend will normally be available at
[http://localhost:5173](http://localhost:5173).

## Quick Test

After all three services are running:
- Open the frontend at [http://localhost:5173](http://localhost:5173)
- Create a deck from the All Decks page
- Add a card to the deck
- Start review mode and flip through the card

## Application Flow

1. **Landing Page** - Open the dashboard or browse decks from the entry page
2. **Dashboard** - View your deck statistics and quick access
3. **All Decks** - Create and manage all your decks
4. **Deck Page** - Add, edit, and delete cards in a deck
5. **Review Page** - Study your cards with flip animation

## Managing the Application

### Stop the Services

```bash
# Stop frontend (press Ctrl+C in the terminal running npm)
# Stop backend (press Ctrl+C in the terminal running uvicorn)

# Stop PostgreSQL
docker compose down
```

### Start Again Later

```bash
# From the project root, start PostgreSQL
docker compose up -d

# Start Backend (from backend directory)
cd backend
source .venv/bin/activate  # or .venv\Scripts\activate on Windows
uvicorn app.main:app --reload --port 8000

# Start Frontend (from frontend directory)
cd frontend
npm run dev
```

### Reset Database

To clear all data and start fresh:

```bash
docker compose down -v
docker compose up -d
```

This will delete all decks, cards, and study sessions.

## API Documentation

While the backend is running, you can access interactive API documentation at:
- Swagger UI: [http://localhost:8000/docs](http://localhost:8000/docs)
- ReDoc: [http://localhost:8000/redoc](http://localhost:8000/redoc)

## Features Implemented

### Complete Feature List

- [x] Modern landing page with hero section
- [x] Dashboard with statistics (deck count, card count)
- [x] Activity heatmap from completed review sessions
- [x] Create, edit, and delete decks
- [x] Create, edit, and delete cards
- [x] Review mode with card flip animation
- [x] Shared layout with header and navigation
- [x] Responsive grid layouts
- [x] Modal forms for all create/edit operations
- [x] Confirmation dialogs for delete operations
- [x] Empty states and loading indicators
- [x] PostgreSQL persistent storage with Docker
- [x] Full CRUD API endpoints
- [x] Basic loading, empty, and error states

### UI Components

- **Header**: Flash Deck branding and current streak display
- **Left Navigation**: Dashboard and All Decks links with active states
- **Cards**: Modern card design with hover effects
- **Modals**: Overlay modals with form validation
- **Flashcard**: 3D flip animation for question/answer reveal

## Project Structure

```
minimal-flashcards/
├── backend/              # FastAPI backend
│   ├── app/
│   │   ├── api/         # API routes
│   │   ├── core/        # Configuration
│   │   ├── db/          # Database setup
│   │   ├── models/      # SQLAlchemy models
│   │   └── schemas/     # Pydantic schemas
│   └── requirements.txt
├── frontend/            # React frontend
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── lib/         # API client
│   │   └── styles/      # CSS styles
│   └── package.json
└── docker-compose.yml   # PostgreSQL setup
```

## Troubleshooting

### Frontend not loading?
- Check that the frontend server is running on port 5173
- Check browser console for errors

### API calls failing?
- Verify backend is running on port 8000
- Check `http://localhost:8000/health` returns `{"status":"healthy"}`

### Database connection errors?
- Check PostgreSQL is running: `docker compose ps`
- Restart PostgreSQL: `docker compose restart postgres`

## Next Steps

You can now:
1. Create multiple decks
2. Add cards to each deck
3. Use the review feature to study
4. Edit and delete content as needed

All data will persist across restarts thanks to the Docker volume.
