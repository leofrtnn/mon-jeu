"""Remplace tous les emojis du code par des icônes vectorielles (<x-i class=ic-NOM></x-i>).
Les symboles typographiques simples (étoile, coche, flèches) sont conservés comme texte.
Usage : python3 tools/purge_emoji.py  (affiche les emojis sans correspondance)"""
import re, glob, sys, collections
M = {}
def m(icon, chars):
    for c in chars.split():
        M[c] = icon
m('gem', '💎'); m('coin', '🪙 💸'); m('poil', '🧔'); m('flask', '🧪 🧬'); m('ore', '🪨 🗿'); m('crystal', '💠 🔹 🔸 🔷 💍')
m('star', '🌟 ⭐ 🥇'); m('sparkle', '✨ 🎉 🌈 💡 🪩 🎨'); m('acorn', '🌰'); m('egg', '🥚 🐣'); m('key', '🗝️ 🔑')
m('ticket', '🎫 🎟️'); m('zob', '🍆'); m('slip', '🩲'); m('moneybag', '💰 🏦')
m('fire', '🔥 🌶️ ♨️ 🥵 🧨 🏮 🪔'); m('drop', '💧 💦 🚿 🧽 🧴 ⛲ 🥤 🥛'); m('leaf', '🌿 🍀 🌺 🌵 🪵'); m('mountain', '⛰️ 🌋')
m('gear', '⚙️ 🔧 🔌 🤖'); m('snow', '❄️ 🥶'); m('wave', '🌊'); m('sun', '☀️ 🌕'); m('cloud', '🌦️ 🌫️ 💨')
m('planet', '🪐 🌌 🌍 🌐 🚀 ☾'); m('tree', '🌳')
m('shield', '🛡️ ⚜️ 🦺 ⛑️'); m('sword', '⚔️ 🤺'); m('dagger', '🗡️ 🔪 🥷'); m('axe', '🪓'); m('orb', '🔮 🧙')
m('heal', '💊 🏥 💉 🩹'); m('music', '🎸 🎤 🎵 🎶 🎺 🥁 🎻'); m('paw', '🐾 🦆 🐓 🐉 🦖 🐞 🦎 🦄 🐆 🦔 🐷 🐱 🦏 🦶')
m('stun', '💤 😴 😵 🌀'); m('poison', '🦠 🤢'); m('blood', '🩸'); m('atkup', '💪 ✊ 👊 🥊'); m('defdown', '📉 🫠')
m('bubble', '🎈 🫧'); m('regen', '💚'); m('taunt', '😤 📣'); m('counter', '🔁'); m('fang', '🧛 🦷')
m('skull', '💀 ☠️ ⚰️ 😈 👹 👻'); m('burst', '💥 💣'); m('bolt', '⚡'); m('heart', '❤️ 💖 💘 😍 🤍 💗')
m('heartbroken', '💔'); m('target', '🎯 🥅')
m('home', '🏠 🏪 ⛩️'); m('people', '👥 🤝 👬 👯'); m('person', '👤 🙋 🚶 🏃 🧍 🙇 🦸 😇 👨‍🍳 🙏 🗣️ 🧘')
m('bag', '🎒'); m('cart', '🛒'); m('chest', '🧰 📦 🏺'); m('gift', '🎁 🎀'); m('trophy', '🏆'); m('medal', '🏅 🥈 🥉')
m('calendar', '📅'); m('scroll', '📜 📄 🧾 📃'); m('clipboard', '📋 📝'); m('flag', '🚩 🏳️'); m('megaphone', '📢')
m('lock', '🔒'); m('unlock', '🔓'); m('check', '✅'); m('cross', '❌ ✖️'); m('no', '🚫 ⛔ 🙅'); m('warning', '⚠️ ⚠')
m('question', '❓ 🤔'); m('info', 'ℹ️'); m('clock', '⏱️ ⏰ 🕐'); m('hourglass', '⏳ ⌛'); m('arrowup', '📈 ⬆️ 📤')
m('arrowdown', '📥'); m('recycle', '♻️ 🔄'); m('hammer', '⚒️ 🔨'); m('book', '📖 📚 📘 📕 📗'); m('chart', '📊')
m('plus', '➕'); m('dice', '🎲 🎰 ♠️'); m('door', '🚪'); m('pin', '📍 📌'); m('potion', '🍾')
m('hat', '🎩 🧢'); m('crown', '👑'); m('shirt', '👕 🧣 🧦 👟 🩳'); m('ring', '📿'); m('glasses', '🕶️ 🧐')
m('mug', '🍺 🍹 ☕ 🥫'); m('bowl', '🍳 🍗 🍞 🍩 🥗 🍖 🥙 🍒')
m('mask', '🤡 😡 😩 😭 🙄 🤫 🤥 🙈 🧠 😤 👏 🎭'); m('screen', '📺 📸 📲 📳'); m('puzzle', '🧩'); m('dumbbell', '🏋️')
m('scales', '⚖️'); m('fast', '⏩ 🏎️'); m('search', '🔍'); m('sound', '🔊 🔔'); m('save', '💾'); m('pen', '✏️')
m('trash', '🗑️ 🧹'); m('dotg', '🟢'); m('dotr', '🔴'); m('dotb', '🔵'); m('bed', '🛏️ 🛋️'); m('flag', '🇫 🇷')
M['🛏️'] = 'home'; M['🛋️'] = 'home'; M['🏟️'] = 'swords'; M['🔢'] = 'chart'; M['🔖'] = 'ticket'; M['🗺️'] = 'pin'
M['💈'] = 'sparkle'; M['✝️'] = 'heal'; M['🪞'] = 'counter'; M['🫁'] = 'wind'; M['🕳️'] = 'door'; M['✂️'] = 'dagger'; M['📏'] = 'chart'; M['🖼️'] = 'screen'; M['🌡️'] = 'fire'; M['🤘'] = 'music'; M['🧶'] = 'shirt'; M['🧱'] = 'ore'; M['🦺'] = 'shield'
# remplacements textuels (symboles qui s'affichent en emoji sur iOS)
TXT = {'▶': '►', '⬆': '↑'}
EMO = re.compile('(?:[\U0001F000-\U0001FAFF☀-➿⬀-⯿⌀-⏿←-⇿■-◿℀-⅏](?:️)?(?:‍[\U0001F000-\U0001FAFF☀-➿](?:️)?)*)')
KEEP = set('★☆✓✦→←↑↓↳➜▲▼▾✕✗◆●○☰⇄⇪◔►≋')
miss = collections.Counter()
def sub(mo):
    e = mo.group(0); base = e.replace('️', '')
    if e in M: return '<x-i class=ic-' + M[e] + '></x-i>'
    if base in M: return '<x-i class=ic-' + M[base] + '></x-i>'
    if base + '️' in M: return '<x-i class=ic-' + M[base + '️'] + '></x-i>'
    if base in TXT: return TXT[base]
    if base in KEEP: return base
    miss[e] += 1
    return e
for f in sorted(glob.glob('js/*.js') + glob.glob('css/*.css')):
    if f.endswith('icons.js'): continue
    s = open(f, encoding='utf-8').read()
    n = EMO.sub(sub, s)
    if n != s:
        open(f, 'w', encoding='utf-8').write(n)
print('sans correspondance :', dict(miss))
