# omercansercan.com

My CV as a small 3D pixel art island you can walk around.

**[Visit the island →](https://omercansercan.com)**

[![The island's start screen](onizleme.png)](https://omercansercan.com)

Each building is a part of my CV: experience, education, research, projects and contact. Find all five pages to complete the Ö in the square. If you are in a hurry, the **Plain CV** button opens everything on one printable page.

## Controls

| | Desktop | Phone |
|---|---|---|
| Walk | WASD, arrow keys or hold the mouse | Touch and hold |
| Run / jump | Shift / Space | |
| Inspect | E | Tap the button |
| Zoom | Wheel, + and - | Pinch |
| Change outfit | C | Menu |

You can also play football, ride the balloon and walk on the giant piano.

## How it works

- Plain HTML, CSS and JavaScript with [Three.js](https://threejs.org). No build step.
- The scene is rendered at a low resolution and scaled up in whole pixels. A final shader pass adds outlines, ambient occlusion, bloom and dithering.
- Buildings, characters and textures are generated in code. There are no model or image files in the game.
- Sounds are synthesised with the Web Audio API.
- Turkish and English. The in-game cards and the plain CV share the same text in `index.html`.

| File | Contents |
|---|---|
| `index.html` | CV text and page structure |
| `oyun.js` | The game |
| `stil.css` | Interface and print styles |

## Run it locally

```
git clone https://github.com/omercansercan/omercansercan.github.io.git
cd omercansercan.github.io
python -m http.server 8000
```

Then open <http://localhost:8000>.

---

**Türkçe:** İçinde gezebileceğin, 3D piksel bir ada olarak hazırlanmış CV'm. Her bina CV'nin bir bölümü. Vaktin yoksa **Düz CV** düğmesi her şeyi tek sayfada açar.

Contact: [iletisim@omercansercan.com](mailto:iletisim@omercansercan.com) · [LinkedIn](https://www.linkedin.com/in/omer-can-sercan-3627b7381/)
