# game/routing.py
from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    # ws://127.0.0.1:8000/ws/game/部屋名/ というURLで接続待機する
    re_path(r'ws/game/(?P<room_name>\w+)/$', consumers.BattleConsumer.as_asgi()),
]