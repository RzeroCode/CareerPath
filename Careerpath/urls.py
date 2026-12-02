from django.contrib import admin
from django.urls import path, re_path

from careers.api import api
from Careerpath.views import frontend

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', api.urls),
    re_path(r'^(?!(?:api|admin|static)(?:/|$))', frontend),  # everything else is a screen of the React app
]
