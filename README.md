# Neighborhood Library Service

A full-stack library management system for managing books, members, and lending operations.

## Tech Stack

| Layer     | Technology                               |
|-----------|------------------------------------------|
| Backend   | Python 3.12 · FastAPI · SQLAlchemy 2     |
| Database  | PostgreSQL 16                            |
| Migrations| Alembic                                  |
| Frontend  | Next.js 14 (App Router) · Tailwind CSS   |
| Infra     | Docker · Docker Compose                  |

---

## Database Schema

```
books
  id              SERIAL PRIMARY KEY
  title           VARCHAR(255)   NOT NULL
  author          VARCHAR(255)   NOT NULL
  isbn            VARCHAR(20)    UNIQUE
  genre           VARCHAR(100)
  published_year  INTEGER
  total_copies    INTEGER        DEFAULT 1
  available_copies INTEGER       DEFAULT 1
  created_at      TIMESTAMPTZ
  updated_at      TIMESTAMPTZ

members
  id              SERIAL PRIMARY KEY
  name            VARCHAR(255)   NOT NULL
  email           VARCHAR(255)   UNIQUE NOT NULL
  phone           VARCHAR(30)
  address         VARCHAR(500)
  membership_date DATE
  created_at      TIMESTAMPTZ
  updated_at      TIMESTAMPTZ

borrow_records
  id          SERIAL PRIMARY KEY
  book_id     INTEGER  REFERENCES books(id)   NOT NULL
  member_id   INTEGER  REFERENCES members(id) NOT NULL
  borrowed_at TIMESTAMPTZ  DEFAULT now()
  returned_at TIMESTAMPTZ  (NULL = still borrowed)
  created_at  TIMESTAMPTZ
```

`available_copies` is automatically incremented/decremented by the borrow and return operations. A book with `available_copies = 0` cannot be borrowed.

---

## Quick Start (Docker Compose — recommended)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (includes Docker Compose)

### 1. Clone the repo

```bash
git clone https://github.com/Sagarshah91/LibraryApp.git
cd LibraryApp
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env if you want custom DB credentials (defaults work fine)
```

### 3. Start everything

```bash
docker compose up --build
```

This will:
1. Start PostgreSQL and wait for it to be healthy
2. Run Alembic migrations automatically
3. Start the FastAPI backend on **http://localhost:8000**
4. Start the Next.js frontend on **http://localhost:3000**

### 4. Open the app

| URL                              | Description               |
|----------------------------------|---------------------------|
| http://localhost:3000            | Frontend (Next.js)        |
| http://localhost:8000/docs       | Swagger UI (API docs)     |
| http://localhost:8000/redoc      | ReDoc API docs            |
| http://localhost:8000/health     | Health check endpoint     |

---

## Running Without Docker (Local Development)

### Prerequisites
- Python 3.12+
- Node.js 20+
- PostgreSQL 16 running locally

### Backend

```bash
cd backend

# Create and activate a virtual environment
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set environment variable
export DATABASE_URL="postgresql://library:library_pass@localhost:5432/library_db"
# Windows PowerShell: $env:DATABASE_URL = "postgresql://..."

# Run database migrations
alembic upgrade head

# Start the server
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Set the API URL
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# Start the dev server
npm run dev
```

---

## REST API Endpoints

### Books — `/api/v1/books`

| Method | Path               | Description              |
|--------|--------------------|--------------------------|
| GET    | `/books`           | List all books           |
| POST   | `/books`           | Create a new book        |
| GET    | `/books/{id}`      | Get a single book        |
| PUT    | `/books/{id}`      | Update a book            |
| DELETE | `/books/{id}`      | Delete a book            |

**Create book body:**
```json
{
  "title": "1984",
  "author": "George Orwell",
  "isbn": "978-0451524935",
  "genre": "Dystopian",
  "published_year": 1949,
  "total_copies": 3
}
```

### Members — `/api/v1/members`

| Method | Path                 | Description              |
|--------|----------------------|--------------------------|
| GET    | `/members`           | List all members         |
| POST   | `/members`           | Register a new member    |
| GET    | `/members/{id}`      | Get a single member      |
| PUT    | `/members/{id}`      | Update member details    |
| DELETE | `/members/{id}`      | Delete a member          |

**Create member body:**
```json
{
  "name": "Jane Doe",
  "email": "jane.doe@example.com",
  "phone": "+1-555-0100",
  "address": "123 Main St, Springfield"
}
```

### Borrows — `/api/v1/borrows`

| Method | Path                        | Description                          |
|--------|-----------------------------|--------------------------------------|
| GET    | `/borrows`                  | List borrow records (filterable)     |
| POST   | `/borrows`                  | Borrow a book                        |
| GET    | `/borrows/{id}`             | Get a single borrow record           |
| POST   | `/borrows/{id}/return`      | Return a borrowed book               |

**Query parameters for `GET /borrows`:**

| Parameter    | Type    | Description                            |
|--------------|---------|----------------------------------------|
| `member_id`  | integer | Filter by member                       |
| `book_id`    | integer | Filter by book                         |
| `active_only`| boolean | Only show un-returned borrows          |
| `skip`       | integer | Pagination offset (default 0)          |
| `limit`      | integer | Pagination limit (default 100)         |

**Borrow book body:**
```json
{ "book_id": 1, "member_id": 1 }
```

---

## Running Tests

```bash
cd backend

# With virtual environment activated
pip install -r requirements.txt
pytest tests/ -v
```

Tests use SQLite in-memory (no PostgreSQL needed) and cover:
- CRUD for books and members
- Borrow / return lifecycle
- Conflict cases (duplicate email, unavailable book, double return)

---

## Project Structure

```
LibraryApp/
├── docker-compose.yml
├── .env.example
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── alembic.ini
│   ├── alembic/
│   │   ├── env.py
│   │   └── versions/
│   │       └── 0001_initial_schema.py
│   ├── app/
│   │   ├── main.py          # FastAPI app & CORS
│   │   ├── config.py        # Settings (pydantic-settings)
│   │   ├── database.py      # SQLAlchemy engine & session
│   │   ├── models/          # ORM models
│   │   │   ├── book.py
│   │   │   ├── member.py
│   │   │   └── borrow_record.py
│   │   ├── schemas/         # Pydantic request/response schemas
│   │   │   ├── book.py
│   │   │   ├── member.py
│   │   │   └── borrow.py
│   │   ├── services/        # Business logic
│   │   │   ├── book_service.py
│   │   │   ├── member_service.py
│   │   │   └── borrow_service.py
│   │   └── routers/         # FastAPI route handlers
│   │       ├── books.py
│   │       ├── members.py
│   │       └── borrows.py
│   └── tests/
│       ├── conftest.py
│       ├── test_books.py
│       ├── test_members.py
│       └── test_borrows.py
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── next.config.js
    ├── tailwind.config.js
    └── src/
        ├── app/
        │   ├── layout.tsx
        │   ├── page.tsx        # Home / dashboard
        │   ├── books/page.tsx  # Books CRUD
        │   ├── members/page.tsx# Members CRUD
        │   └── borrows/page.tsx# Borrow & Return
        └── lib/
            └── api.ts          # Typed API client
```
