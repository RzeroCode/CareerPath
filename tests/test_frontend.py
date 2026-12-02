import pytest


@pytest.fixture
def built(settings, tmp_path):
    (tmp_path / "index.html").write_text('<div id="root"></div>', encoding="utf-8")
    settings.FRONTEND_DIST = tmp_path


@pytest.mark.parametrize("path", ["/", "/universities/5", "/en/anything?x=1", "/adminx", "/apis"])
def test_every_screen_path_gets_the_app_page(client, built, path):
    response = client.get(path)
    assert response.status_code == 200
    assert b'id="root"' in response.content
    assert "no-cache" in response["Cache-Control"]  # a new build must reach browsers at once


@pytest.mark.django_db
@pytest.mark.parametrize("path", ["/api/v1/nothing", "/static/nothing.js", "/api", "/static"])
def test_api_and_static_paths_are_not_the_app_page(client, built, path):
    response = client.get(path, follow=True)
    assert response.status_code == 404 and b'id="root"' not in response.content


def test_admin_without_slash_still_redirects(client, built):
    response = client.get("/admin")
    assert response.status_code == 301 and response["Location"] == "/admin/"


def test_missing_build_says_how_to_build(client, settings, tmp_path):
    settings.FRONTEND_DIST = tmp_path
    response = client.get("/")
    assert response.status_code == 503
    assert b"npm run build" in response.content
