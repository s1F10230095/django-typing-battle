# game/views.py
from django.shortcuts import render
from django.contrib.auth.decorators import login_required
from django.contrib.auth.forms import UserCreationForm
from django.urls import reverse_lazy
from django.views import generic
from .models import TypingProblem
import json
import google.generativeai as genai
import ast
import re
import os
import unicodedata  # 文字変換用
from dotenv import load_dotenv

# 環境変数の読み込み
load_dotenv()
GOOGLE_API_KEY = os.getenv('GOOGLE_API_KEY')
genai.configure(api_key=GOOGLE_API_KEY)

# ---------------------------------------------------------
# ユーティリティ関数
# ---------------------------------------------------------
def remove_accents(input_str):
    """
    文字列からアクセント記号や濁点を取り除く
    例: "Pokémon" -> "Pokemon", "café" -> "cafe"
    """
    nfkd_form = unicodedata.normalize('NFKD', input_str)
    return "".join([c for c in nfkd_form if not unicodedata.combining(c)])

# ---------------------------------------------------------
# ユーザー登録機能
# ---------------------------------------------------------
class SignUpView(generic.CreateView):
    form_class = UserCreationForm
    success_url = reverse_lazy('login')
    template_name = 'registration/signup.html'

# ---------------------------------------------------------
# ロビー画面
# ---------------------------------------------------------
@login_required
def lobby(request):
    return render(request, 'game/lobby.html')

# ---------------------------------------------------------
# ゲーム画面（メイン処理）
# ---------------------------------------------------------
@login_required
def game(request, room_name):
    theme = request.GET.get('theme')
    problems_list = []

    # 1. テーマ指定がある場合：Gemini APIでお題を生成
    if theme:
        try:
            model = genai.GenerativeModel('models/gemini-2.5-flash')
            
            # AIへの指示（アクセント禁止も念のため含める）
            prompt = f"""
            Generate a Python list of 10 short typing phrases related to the theme: "{theme}".
            Strictly output ONLY the list. No markdown, no explanation.
            Constraints: Use standard English alphabet only. No accents (e.g. "Pokemon" not "Pokémon").
            Example: ["Word1", "Word2", "Word3"]
            """
            
            response = model.generate_content(prompt)
            text = response.text.strip()

            # リスト抽出処理
            match = re.search(r'\[.*\]', text, re.DOTALL)
            if match:
                list_str = match.group(0)
                raw_list = ast.literal_eval(list_str)
                
                # ★ここで強制的にアクセント記号を削除（安全装置）
                problems_list = [remove_accents(str(word)) for word in raw_list]
            
        except Exception as e:
            print(f"AI Generation Error: {e}")

    # 2. バックアップ処理（テーマなし or AI失敗時）
    if not problems_list:
        problems_list = list(TypingProblem.objects.order_by('id')[:10].values_list('sentence', flat=True))

    problems_json = json.dumps(problems_list)

    return render(request, 'game/index.html', {
        'problems_json': problems_json,
        'room_name': room_name,
        'player_name': request.user.username 
    })