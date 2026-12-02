from pathlib import Path

from shared.utils.plugins import WAN2GPPlugin


class ImageComparer(WAN2GPPlugin):
    def setup_ui(self):
        script = Path(__file__).with_name("comparer.js")
        self.add_custom_js(script.read_text(encoding="utf-8"))
