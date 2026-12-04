# Wan2GP Image Comparer

Compare an edited image with its original reference directly in the Wan2GP output preview. Move your mouse across the image to see what changed. The comparer works in both the regular preview and fullscreen.

## Screenshots

**Slide mode — edited image on the left, original on the right.**

<img width="500" alt="Slide comparison showing the edited image on the left and the original on the right" src="https://github.com/user-attachments/assets/6938cc60-0033-46dc-8671-15368e65ed28" />

| A — Edited image | B — Original reference image |
|:---:|:---:|
| <img width="400" alt="Edited image in A view" src="https://github.com/user-attachments/assets/48a6ed12-d9e8-4b95-b7ec-22aaa8e87b2c" /> | <img width="400" alt="Original reference image in B view" src="https://github.com/user-attachments/assets/18c94b39-0aa4-44fc-86d7-5be9b8a4482a" /> |

**Fullscreen.**
<img width="1919" height="1199" alt="Full screen" src="https://github.com/user-attachments/assets/0d66482d-6539-4ba9-859c-ce5dc9b15864" />


## Installation

1. On this GitHub page, click **Code → Download ZIP**.
2. Extract the ZIP and open the `wan2gp-image-comparer-main` folder.
3. Copy the folder that contains `plugin.py`, `plugin_info.json`, `comparer.js`, and `__init__.py` into your Wan2GP `plugins` directory. Rename the copied folder to `wan2gp-image-comparer`.
4. Restart Wan2GP and refresh its browser tab. If needed, enable **Image Comparer** in the Plugin Manager.

For Pinokio users, the plugin folder is typically at `pinokio/api/wan.git/app/plugins/wan2gp-image-comparer/`. The `plugin.py` file should be directly inside that folder.

## How to use it

Load a reference image, generate an edit, and open the edited image in the output preview. If you have multiple reference images loaded, the comparer uses the first one.

| Control | What it does |
| --- | --- |
| **Slide** | Move your mouse left or right across the preview. The divider follows your pointer, showing the edit on the left and the original on the right. |
| **A** | Show only the edited image. |
| **B** | Show only the original reference. |

Inspired by the Ausboss Image Comparer.
