import pytest


@pytest.mark.django_db
def test_api_docs_render(client):
    assert client.get("/api/docs").status_code == 200


@pytest.mark.django_db
def test_admin_login_page_renders(client):
    assert client.get("/admin/login/").status_code == 200
