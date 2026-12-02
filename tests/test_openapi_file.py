import json

from django.conf import settings
from ninja.responses import NinjaJSONEncoder

from careers.api import api

REGENERATE = ("python manage.py export_openapi_schema --api careers.api.api --output frontend/openapi.json "
              "--indent 2 --sorted, then `npm run api` in frontend/")


def test_screen_types_come_from_the_current_api():
    """frontend/openapi.json is what the screen's TypeScript types are generated from; CI checks those match it."""
    committed = json.loads((settings.BASE_DIR / "frontend" / "openapi.json").read_text(encoding="utf-8"))
    live = json.loads(json.dumps(api.get_openapi_schema(), cls=NinjaJSONEncoder))
    assert committed == live, f"The API changed. Run: {REGENERATE}"
