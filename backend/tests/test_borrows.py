import pytest


@pytest.fixture
def book_and_member(client):
    book = client.post("/api/v1/books", json={"title": "Borrow Book", "author": "Author", "total_copies": 1}).json()
    member = client.post("/api/v1/members", json={"name": "Eve", "email": "eve@example.com"}).json()
    return book, member


def test_borrow_book(client, book_and_member):
    book, member = book_and_member
    resp = client.post("/api/v1/borrows", json={"book_id": book["id"], "member_id": member["id"]})
    assert resp.status_code == 201
    data = resp.json()
    assert data["returned_at"] is None
    assert data["book"]["id"] == book["id"]


def test_borrow_unavailable_book(client, book_and_member):
    book, member = book_and_member
    # Borrow the only copy
    client.post("/api/v1/borrows", json={"book_id": book["id"], "member_id": member["id"]})
    # Try to borrow again
    resp = client.post("/api/v1/borrows", json={"book_id": book["id"], "member_id": member["id"]})
    assert resp.status_code == 409


def test_return_book(client, book_and_member):
    book, member = book_and_member
    borrow = client.post("/api/v1/borrows", json={"book_id": book["id"], "member_id": member["id"]}).json()
    resp = client.post(f"/api/v1/borrows/{borrow['id']}/return")
    assert resp.status_code == 200
    assert resp.json()["returned_at"] is not None


def test_double_return(client, book_and_member):
    book, member = book_and_member
    borrow = client.post("/api/v1/borrows", json={"book_id": book["id"], "member_id": member["id"]}).json()
    client.post(f"/api/v1/borrows/{borrow['id']}/return")
    resp = client.post(f"/api/v1/borrows/{borrow['id']}/return")
    assert resp.status_code == 409


def test_list_borrows_by_member(client, book_and_member):
    book, member = book_and_member
    client.post("/api/v1/borrows", json={"book_id": book["id"], "member_id": member["id"]})
    resp = client.get(f"/api/v1/borrows?member_id={member['id']}")
    assert resp.status_code == 200
    assert len(resp.json()) >= 1


def test_list_active_borrows(client, book_and_member):
    book, member = book_and_member
    borrow = client.post("/api/v1/borrows", json={"book_id": book["id"], "member_id": member["id"]}).json()
    resp = client.get("/api/v1/borrows?active_only=true")
    assert resp.status_code == 200
    ids = [b["id"] for b in resp.json()]
    assert borrow["id"] in ids
