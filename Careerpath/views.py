from django.conf import settings
from django.http import HttpResponse
from django.views.decorators.cache import never_cache


@never_cache  # the page names the current build's hashed files, so it must not outlive a release
def frontend(request):
    """The React app's page for every non-API path; the app's router picks the screen."""
    try:
        return HttpResponse((settings.FRONTEND_DIST / 'index.html').read_bytes())
    except FileNotFoundError:
        return HttpResponse('The screen is not built yet: run "npm run build" in frontend/.',
                            status=503, content_type='text/plain')
