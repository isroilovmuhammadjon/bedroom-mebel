#!/usr/bin/env python3
"""Bedroom Mebel bot: answers /start (and any other private message) with a greeting and buttons.

It only reads messages sent to the bot and replies to them. Orders from the site keep going through the
relay as before; this script does not touch it.

Needs nothing but Python 3. The bot token is read from the environment variable BOT_TOKEN, or from the
file named in BOT_TOKEN_FILE. It is never printed.

    BOT_TOKEN=... python3 start_bot.py
"""
import html, json, os, sys, time, urllib.error, urllib.request

API = os.environ.get('TG_API', 'https://api.telegram.org')
SITE = os.environ.get('SITE_URL', 'https://isroilovmuhammadjon.github.io/bedroom-mebel/')
MANAGER = os.environ.get('MANAGER_URL', 'https://t.me/Shaxriyor723')
CHANNEL = os.environ.get('CHANNEL_URL', 'https://t.me/bedroom_mebel')
PHONE = os.environ.get('SHOP_PHONE', '+998 99 723 77 07')

TEXT = {
    'uz': ("Assalomu alaykum{name}! 👋\n\n"
           "<b>Bedroom Mebel</b>: buyurtma asosida yotoqxona mebellari. Karavot, shkaf, tumba, trilyaj, parta.\n\n"
           "🛏 Katalogda har bir mebelni 3D da aylantirib ko‘rasiz, rang va o‘lchamni tanlaysiz, savatga qo‘shib buyurtma berasiz.\n\n"
           "📞 {phone}"),
    'ru': ("Здравствуйте{name}! 👋\n\n"
           "<b>Bedroom Mebel</b>: мебель для спальни на заказ. Кровати, шкафы, тумбы, туалетные столики, письменные столы.\n\n"
           "🛏 В каталоге каждую модель можно покрутить в 3D, выбрать цвет и размер, добавить в корзину и оформить заказ.\n\n"
           "📞 {phone}"),
}
BTN = {
    'uz': ('🛏 Katalogni ochish', '✍️ Telegramda yozish', '📣 Kanalimiz'),
    'ru': ('🛏 Открыть каталог', '✍️ Написать в Telegram', '📣 Наш канал'),
}


def token():
    t = os.environ.get('BOT_TOKEN', '').strip()
    f = os.environ.get('BOT_TOKEN_FILE', '').strip()
    if not t and f:
        with open(f, encoding='utf-8') as fh:
            t = fh.read().strip()
    if not t:
        sys.exit('BOT_TOKEN topilmadi: BOT_TOKEN yoki BOT_TOKEN_FILE ni bering.')
    return t


def call(tok, method, payload, timeout=20):
    """One Bot API call. Returns the decoded answer; errors never include the token."""
    req = urllib.request.Request(f'{API}/bot{tok}/{method}', data=json.dumps(payload).encode(),
                                 headers={'content-type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        try:
            return json.loads(e.read().decode())
        except Exception:
            return {'ok': False, 'error_code': e.code, 'description': 'HTTP %s' % e.code}
    except Exception as e:                       # no network, timeout: say what kind, never the address
        return {'ok': False, 'error_code': 0, 'description': type(e).__name__}


def greeting(user):
    lang = 'ru' if str(user.get('language_code', '')).lower().startswith('ru') else 'uz'
    first = html.escape(str(user.get('first_name', ''))[:40].strip())
    name = (', ' + first) if first else ''
    a, b, c = BTN[lang]
    return {
        'text': TEXT[lang].format(name=name, phone=PHONE),
        'parse_mode': 'HTML',
        'disable_web_page_preview': True,
        'reply_markup': {'inline_keyboard': [
            [{'text': a, 'web_app': {'url': SITE}}],
            [{'text': b, 'url': MANAGER}, {'text': c, 'url': CHANNEL}],
        ]},
    }


def handle(tok, upd, last):
    msg = upd.get('message') or {}
    chat = msg.get('chat') or {}
    if chat.get('type') != 'private':          # never talk in groups or channels
        return
    cid, now = chat.get('id'), time.time()
    if now - last.get(cid, 0) < 3:             # one answer per person per 3 s
        return
    last[cid] = now
    r = call(tok, 'sendMessage', dict(greeting(msg.get('from') or {}), chat_id=cid))
    if not r.get('ok'):
        print('sendMessage:', r.get('error_code'), r.get('description'), flush=True)


def main():
    tok, offset, last = token(), None, {}
    me = call(tok, 'getMe', {})
    if not me.get('ok'):
        sys.exit('Telegramga ulanib bo‘lmadi yoki token ishlamadi: %s %s' % (me.get('error_code'), me.get('description')))
    print('Bot ishlayapti: @%s' % me['result'].get('username'), flush=True)
    while True:
        try:
            p = {'timeout': 50, 'allowed_updates': ['message']}
            if offset is not None:
                p['offset'] = offset
            r = call(tok, 'getUpdates', p, timeout=65)
            if not r.get('ok'):
                if r.get('error_code') == 409:
                    print('409: botga webhook ulangan yoki boshqa dastur ham xabarlarni o‘qiyapti. '
                          'Bir vaqtda faqat bittasi ishlay oladi.', flush=True)
                    time.sleep(30)
                else:
                    print('getUpdates:', r.get('error_code'), r.get('description'), flush=True)
                    time.sleep(5)
                continue
            for upd in r.get('result', []):
                offset = upd['update_id'] + 1
                try:
                    handle(tok, upd, last)
                except Exception as e:           # one bad message must not stop the bot
                    print('xato:', type(e).__name__, flush=True)
        except KeyboardInterrupt:
            return
        except Exception as e:                   # network hiccup: wait and go on
            print('tarmoq:', type(e).__name__, flush=True)
            time.sleep(5)
        if os.environ.get('ONCE'):
            return


if __name__ == '__main__':
    main()
