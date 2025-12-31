# Typing Battle (Race to 10)

リアルタイム通信技術（WebSocket）を使用した、1対1のオンラインタイピング対戦ゲームです。
インフラ構築からバックエンド開発までを一貫して行い、VPS上での本番稼働を実現しました。

## 🎮 デモ
実際に稼働中のサーバーで遊べます。
* **Demo URL:** [http://160.251.210.159](http://160.251.210.159)
> **Note:** 現在、VPS上で稼働中です。

## 🛠 使用技術

### Backend
* **Language:** Python 3.12
* **Framework:** Django 5.1
* **Real-time:** Django Channels (WebSocket) / Daphne & Uvicorn

### Infrastructure (Production)
PaaS (Render/Heroku) 等は使用せず、Linuxサーバーを一から構築しました。
* **Server:** VPS (ConoHa) / Ubuntu 22.04
* **Web Server:** Nginx (Reverse Proxy / WebSocket対応)
* **App Server:** Gunicorn (WSGI) & Uvicorn (ASGI)
* **Process Management:** Systemd (デーモン化・自動復旧構成)
* **Static Files:** WhiteNoise

## 💡 こだわったポイント

1.  **リアルタイム通信の実現 (WebSocket)**
    * Django Channelsを使用し、HTTP通信とWebSocket通信をハイブリッドで処理するアーキテクチャを構築。
    * ラグの少ない対戦環境を実現しました。

2.  **本番環境のインフラ構築 (Nginx + Uvicorn)**
    * 開発用サーバー(`runserver`)ではなく、本番運用に耐えうる構成（Nginx + Gunicorn/Uvicorn）を構築しました。
    * Nginxでリクエストを受け、WebSocket通信のみをASGIサーバー(Uvicorn)へ、通常のHTTP通信をWSGIサーバーへ適切に振り分ける設定を行っています。

3.  **プロセスの永続化**
    * Systemdを使用してアプリケーションをデーモン化し、サーバー再起動時にも自動的にサービスが復旧する仕組みを導入しました。

## 🚀 環境構築 (Local)

手元のPCで動かす場合の手順です。

```bash
# 1. Clone repository
git clone [https://github.com/](https://github.com/)【あなたのユーザー名】/typing-battle.git
cd typing-battle

# 2. Create virtual environment
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Run migrations
python manage.py migrate

# 5. Run server
python manage.py runserver
