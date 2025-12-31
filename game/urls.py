# game/urls.py (新しく作る)
from django.urls import path
from . import views

urlpatterns = [
    path('', views.lobby, name='lobby'),
    path('game/<str:room_name>/', views.game, name='game'),
    path('signup/', views.SignUpView.as_view(), name='signup'),
]