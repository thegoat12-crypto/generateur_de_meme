from flask import Flask, render_template, request, redirect, url_for, send_from_directory, jsonify
import os, json
from werkzeug.utils import secure_filename

app = Flask(__name__)

UPLOAD_FOLDER = "generated"
DATA_FILE = "memes.json"
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "gif"}

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

# Charger les données de la galerie
if os.path.exists(DATA_FILE):
    with open(DATA_FILE, "r", encoding="utf-8") as f:
        gallery_data = json.load(f)
else:
    gallery_data = []

def save_gallery():
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(gallery_data, f, ensure_ascii=False, indent=2)

def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route("/")
def index():
    return render_template("index.html", gallery=gallery_data)

@app.route("/upload", methods=["POST"])
def upload_file():
    if "file" not in request.files:
        return jsonify({"error": "Pas de fichier"}), 400
    file = request.files["file"]
    if file.filename == "":
        return jsonify({"error": "Fichier vide"}), 400
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
        file.save(path)
        return jsonify({"url": url_for("uploaded_file", filename=filename)})
    return jsonify({"error": "Format non autorisé"}), 400

@app.route("/save_meme", methods=["POST"])
def save_meme():
    data = request.form
    img_url = data.get("img_url")
    top_text = data.get("top_text")
    bottom_text = data.get("bottom_text")
    top_x = float(data.get("top_x"))
    top_y = float(data.get("top_y"))
    bottom_x = float(data.get("bottom_x"))
    bottom_y = float(data.get("bottom_y"))

    meme_entry = {
        "img_url": img_url,
        "top_text": top_text,
        "bottom_text": bottom_text,
        "top_x": top_x,
        "top_y": top_y,
        "bottom_x": bottom_x,
        "bottom_y": bottom_y
    }
    gallery_data.append(meme_entry)
    save_gallery()
    return jsonify(meme_entry)

@app.route("/delete_meme", methods=["POST"])
def delete_meme():
    data = request.get_json()
    img_url = data.get("img_url")
    global gallery_data
    gallery_data = [m for m in gallery_data if m["img_url"] != img_url]
    save_gallery()
    # Supprimer le fichier image si besoin
    filename = img_url.split("/")[-1]
    path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
    if os.path.exists(path):
        os.remove(path)
    return jsonify({"success": True})

@app.route("/generated/<filename>")
def uploaded_file(filename):
    return send_from_directory(app.config["UPLOAD_FOLDER"], filename)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
# Pour exécuter l'application, utilisez la commande : python app.py
