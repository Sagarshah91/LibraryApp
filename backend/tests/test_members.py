def test_create_member(client):
    payload = {"name": "Alice", "email": "alice@example.com", "phone": "555-0101"}
    resp = client.post("/api/v1/members", json=payload)
    assert resp.status_code == 201
    assert resp.json()["email"] == "alice@example.com"


def test_duplicate_email(client):
    payload = {"name": "Bob", "email": "bob@example.com"}
    client.post("/api/v1/members", json=payload)
    resp = client.post("/api/v1/members", json=payload)
    assert resp.status_code == 409


def test_update_member(client):
    created = client.post("/api/v1/members", json={"name": "Carol", "email": "carol@example.com"}).json()
    resp = client.put(f"/api/v1/members/{created['id']}", json={"phone": "555-9999"})
    assert resp.status_code == 200
    assert resp.json()["phone"] == "555-9999"


def test_list_members(client):
    client.post("/api/v1/members", json={"name": "Dave", "email": "dave@example.com"})
    resp = client.get("/api/v1/members")
    assert resp.status_code == 200
    assert len(resp.json()) >= 1
