# Bot /start ga javob berishi

`start_bot.py` botga yozgan odamga salomlashadi va uchta tugma ko'rsatadi: **Katalogni ochish**, **Telegramda yozish**, **Kanalimiz**. Telegram tili ruscha bo'lgan odamga ruscha yozadi.

Bu alohida kichik dastur. Saytdan keladigan buyurtmalarga tegmaydi, ular avvalgidek ishlayveradi.

## O'rnatish (serverda, 5 daqiqa)

Serverga kiring va quyidagilarni birma-bir bajaring.

1. Dasturni yuklab oling:

```bash
sudo mkdir -p /opt/bedroom-bot && sudo curl -fsSL -o /opt/bedroom-bot/start_bot.py https://raw.githubusercontent.com/isroilovmuhammadjon/bedroom-mebel/main/server/start_bot.py
```

2. Token uchun fayl oching. Ochilgan oynaga `BOT_TOKEN=` deb yozing va davomidan tokenni qo'ying (bo'sh joysiz), saqlang (Ctrl+O, Enter, Ctrl+X):

```bash
sudo nano /etc/bedroom-bot.env
```

3. Faylni faqat root o'qiy oladigan qiling:

```bash
sudo chmod 600 /etc/bedroom-bot.env
```

4. Dastur server yonganda o'zi ishga tushadigan qiling:

```bash
printf '[Unit]\nDescription=Bedroom Mebel bot /start\nAfter=network-online.target\n\n[Service]\nEnvironmentFile=/etc/bedroom-bot.env\nExecStart=/usr/bin/python3 /opt/bedroom-bot/start_bot.py\nRestart=always\nRestartSec=5\nDynamicUser=yes\n\n[Install]\nWantedBy=multi-user.target\n' | sudo tee /etc/systemd/system/bedroom-bot.service >/dev/null
```

5. Ishga tushiring:

```bash
sudo systemctl daemon-reload && sudo systemctl enable --now bedroom-bot
```

6. Tekshiring. `Bot ishlayapti: @bedroommebel_buyurtma_bot` degan qator chiqishi kerak:

```bash
sudo journalctl -u bedroom-bot -n 5 --no-pager
```

Keyin Telegramda botga `/start` yozing.

## Agar ishlamasa

- **"409: botga webhook ulangan..."** chiqsa: botni boshqa dastur ham o'qiyapti. Bu qatorni Claude'ga yuboring.
- **"Telegramga ulanib bo'lmadi yoki token ishlamadi"** chiqsa: `/etc/bedroom-bot.env` dagi tokenni tekshiring.
- To'xtatish: `sudo systemctl disable --now bedroom-bot`

## Matnni o'zgartirish

Salomlashuv matni `start_bot.py` ichida, `TEXT` degan joyda. O'zgartirgandan keyin: `sudo systemctl restart bedroom-bot`
