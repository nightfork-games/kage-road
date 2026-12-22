# 影街道 Kage Road

![影街道 Kage Road](preview.jpg)

江戸時代の日本全国を旅する、侍と忍者の3DアクションRPG。NIGHTFORK GAMES の最初の無料ゲームです。

**遊ぶ / Play:** https://nightfork-games.github.io/kage-road/

A free 3D samurai and ninja action RPG by NIGHTFORK GAMES. Travel the whole of Edo-period Japan on foot, by horse or by boat.

## 操作 / Controls

| キー Key | 日本語 | English |
|---|---|---|
| W A S D / Shift | 歩く / 走る | Move / sprint |
| Space / Q | 跳ぶ / 躱す | Jump / dodge |
| 左クリック Left click / V | 斬る / 強く斬る | Attack / heavy attack |
| 右クリック Right click / B | 受ける・見切り | Block, parry |
| F / C | 技 / 術 | Skills |
| H | 馬・舟 | Horse, boat |
| E | 話す・釣り | Talk, fish |
| G | 武器を持ちかえる | Change weapon |
| M / L / Esc | 地図 / 全画面 / メニュー | Map / full screen / menu |

スマートフォンでは画面のボタンで遊べます。On phones, use the on-screen buttons.

## みんなで遊ぶ / Online

タイトルで「みんなで」を選び、友だちと同じ合言葉を入れます（8人まで）。サーバーはなく、プレイヤー同士が直接つながります。相手にIPアドレスが伝わることがあります。

Choose Online and enter the same room password as your friends (up to 8 players). There is no server: players connect directly (WebRTC), so others may be able to see your IP address.

## 動かし方 / Run locally

ビルドは不要です。フォルダを簡単なサーバーで開いてください。No build step.

```
python3 -m http.server 8000
```

## 使っているもの / Credits

- 人体モデル Human base mesh: [MakeHuman](http://www.makehumancommunity.org) (CC0)
- 動き Motion: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), BVH conversion by B. Hahne
- 海岸線 Coastline: [Natural Earth](https://www.naturalearthdata.com) (public domain)
- 描画 Rendering: [three.js](https://threejs.org) (MIT)
- 書体 Fonts: Shippori Mincho, Yuji Boku, Oxanium (SIL Open Font License)
- オンライン Online: [Trystero](https://github.com/dmotz/trystero) (MIT)
