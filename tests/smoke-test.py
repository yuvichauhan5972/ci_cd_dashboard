from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
html = (root / "index.html").read_text(encoding="utf-8")
js = (root / "js/app.js").read_text(encoding="utf-8")
css = (root / "css/style.css").read_text(encoding="utf-8")

required = ["id=\"taskForm\"", "id=\"taskList\"", 'href="css/style.css"', 'src="js/app.js"']
missing = [item for item in required if item not in html]
assert not missing, f"Missing HTML elements or asset links: {missing}"
assert "function render()" in js, "Task rendering function not found"
assert "localStorage" in js, "Task persistence not found"
assert len(css.strip()) > 100, "Stylesheet appears empty"
print("Smoke tests passed: HTML, JavaScript, CSS, and task persistence are present.")
