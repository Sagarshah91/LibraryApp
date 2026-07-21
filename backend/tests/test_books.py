def test_list_books_empty(client):
    resp = client.get("/api/v1/books")
    assert resp.status_code == 200
    assert resp.json() == []


def test_create_book(client):
    payload = {"title": "1984", "author": "George Orwell", "total_copies": 2}
    resp = client.post("/api/v1/books", json=payload)
    assert resp.status_code == 201
    data = resp.json()
    assert data["title"] == "1984"
    assert data["available_copies"] == 2


def test_get_book(client):
    created = client.post("/api/v1/books", json={"title": "Dune", "author": "Frank Herbert"}).json()
    resp = client.get(f"/api/v1/books/{created['id']}")
    assert resp.status_code == 200
    assert resp.json()["title"] == "Dune"


def test_update_book(client):
    created = client.post("/api/v1/books", json={"title": "Old Title", "author": "A"}).json()
    resp = client.put(f"/api/v1/books/{created['id']}", json={"title": "New Title"})
    assert resp.status_code == 200
    assert resp.json()["title"] == "New Title"


def test_get_book_not_found(client):
    resp = client.get("/api/v1/books/99999")
    assert resp.status_code == 404


def test_delete_book(client):
    created = client.post("/api/v1/books", json={"title": "To Delete", "author": "X"}).json()
    resp = client.delete(f"/api/v1/books/{created['id']}")
    assert resp.status_code == 204
