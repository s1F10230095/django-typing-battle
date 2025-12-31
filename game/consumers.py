# game/consumers.py
import json
from channels.generic.websocket import AsyncWebsocketConsumer

class BattleConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        # URLから部屋名を取得（後で設定するrouting.pyと対応）
        self.room_name = self.scope['url_route']['kwargs']['room_name']
        self.room_group_name = f'battle_{self.room_name}'

        # グループ（部屋）に参加
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        # 接続を受け入れる
        await self.accept()

    async def disconnect(self, close_code):
        # グループから離脱
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    # JavaScriptからメッセージを受け取った時の処理
    async def receive(self, text_data):
        text_data_json = json.loads(text_data)
        message = text_data_json['message']

        # 同じ部屋の全員（自分含む）にメッセージを転送
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'chat_message',  # 下の関数名と対応
                'message': message
            }
        )

    # group_sendで送られたメッセージを各ユーザーに届ける処理
    async def chat_message(self, event):
        message = event['message']

        # WebSocketでJavaScriptに送信
        await self.send(text_data=json.dumps({
            'message': message
        }))