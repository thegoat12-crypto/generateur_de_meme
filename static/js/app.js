const imageInput = document.getElementById("imageInput");
const topTextInput = document.getElementById("topText");
const bottomTextInput = document.getElementById("bottomText");
const canvas = document.getElementById("memeCanvas");
const ctx = canvas.getContext("2d");
const gallery = document.getElementById("gallery");
const downloadBtn = document.getElementById("downloadBtn");
const shareBtn = document.getElementById("shareBtn");

let image = null;
let currentMeme = null; // Objet mème courant pour modification
let texts = {
  top: { text: "", x: 200, y: 50 },
  bottom: { text: "", x: 200, y: 300 }
};
let draggingText = null;

// Dessiner le mème
function drawMeme() {
  if (!image) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "white";
  ctx.strokeStyle = "black";
  ctx.lineWidth = 3;
  ctx.textAlign = "center";
  ctx.font = `${canvas.width / 12}px Impact`;

  ctx.fillText(texts.top.text, texts.top.x, texts.top.y);
  ctx.strokeText(texts.top.text, texts.top.x, texts.top.y);

  ctx.fillText(texts.bottom.text, texts.bottom.x, texts.bottom.y);
  ctx.strokeText(texts.bottom.text, texts.bottom.x, texts.bottom.y);
}

// Sauvegarder le mème actuel dans la galerie
function saveCurrentMeme() {
  if (!image) return;
  const img_url = image.src;

  const formData = new URLSearchParams();
  formData.append("img_url", img_url);
  formData.append("top_text", texts.top.text);
  formData.append("bottom_text", texts.bottom.text);
  formData.append("top_x", texts.top.x);
  formData.append("top_y", texts.top.y);
  formData.append("bottom_x", texts.bottom.x);
  formData.append("bottom_y", texts.bottom.y);

  fetch("/save_meme", { method: "POST", body: formData })
    .then(res => res.json())
    .then(meme => {
      addToGallery(meme);
    });
}

// Ajouter un mème à la galerie côté client
function addToGallery(meme) {
  // Vérifier si déjà présent pour éviter doublon
  if ([...gallery.children].some(item => item.dataset.img === meme.img_url)) return;

  const div = document.createElement("div");
  div.className = "gallery-item";
  div.dataset.img = meme.img_url;
  div.dataset.top = meme.top_text;
  div.dataset.bottom = meme.bottom_text;
  div.dataset.topx = meme.top_x;
  div.dataset.topy = meme.top_y;
  div.dataset.bottomx = meme.bottom_x;
  div.dataset.bottomy = meme.bottom_y;

  div.innerHTML = `
    <img src="${meme.img_url}" alt="meme">
    <button class="deleteBtn">🗑 Supprimer</button>
  `;
  gallery.appendChild(div);
}

// Upload image
imageInput.addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;

  // Sauvegarde automatique de l'image précédente
  if (image) saveCurrentMeme();

  const reader = new FileReader();
  reader.onload = function(event) {
    image = new Image();
    image.src = event.target.result;
    image.onload = () => {
      canvas.width = Math.min(image.width, 600);
      canvas.height = image.height * (canvas.width / image.width);

      texts.top = { text: "", x: canvas.width / 2, y: 50 };
      texts.bottom = { text: "", x: canvas.width / 2, y: canvas.height - 50 };

      topTextInput.value = "";
      bottomTextInput.value = "";

      drawMeme();
    };
  };
  reader.readAsDataURL(file);
});

// Texte en direct
topTextInput.addEventListener("input", e => { texts.top.text = e.target.value; drawMeme(); });
bottomTextInput.addEventListener("input", e => { texts.bottom.text = e.target.value; drawMeme(); });

// Drag & drop textes
canvas.addEventListener("mousedown", e => {
  const mx = e.offsetX, my = e.offsetY;
  if(Math.abs(mx - texts.top.x) < 100 && Math.abs(my - texts.top.y) < 40) draggingText = "top";
  else if(Math.abs(mx - texts.bottom.x) < 100 && Math.abs(my - texts.bottom.y) < 40) draggingText = "bottom";
});
canvas.addEventListener("mousemove", e => { if(draggingText){ texts[draggingText].x = e.offsetX; texts[draggingText].y = e.offsetY; drawMeme(); } });
canvas.addEventListener("mouseup", () => { draggingText = null; });

// Télécharger
downloadBtn.addEventListener("click", ()=>{
  const link=document.createElement("a");
  link.download="meme.png";
  link.href=canvas.toDataURL();
  link.click();
});

// Partager
shareBtn.addEventListener("click", ()=>{
  canvas.toBlob(blob=>{
    const file = new File([blob],"meme.png",{type:"image/png"});
    if(navigator.share) navigator.share({files:[file],title:"Mon mème",text:"Regarde ce mème !"});
    else alert("Le partage n'est pas supporté sur ce navigateur.");
  });
});

// Galerie : supprimer ou modifier
gallery.addEventListener("click", e => {
  const item = e.target.closest(".gallery-item");
  if(!item) return;

  if(e.target.classList.contains("deleteBtn")){
    fetch("/delete_meme", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body: JSON.stringify({ img_url: item.dataset.img })
    }).then(res => res.json()).then(data => { if(data.success) item.remove(); });
  } else if(e.target.tagName === "IMG"){
    // Modifier le mème en rechargeant image + textes + positions
    image = new Image();
    image.src = item.dataset.img;
    image.onload = () => {
      canvas.width = Math.min(image.width, 600);
      canvas.height = image.height * (canvas.width / image.width);

      texts.top.text = item.dataset.top;
      texts.bottom.text = item.dataset.bottom;
      texts.top.x = parseFloat(item.dataset.topx);
      texts.top.y = parseFloat(item.dataset.topy);
      texts.bottom.x = parseFloat(item.dataset.bottomx);
      texts.bottom.y = parseFloat(item.dataset.bottomy);

      topTextInput.value = texts.top.text;
      bottomTextInput.value = texts.bottom.text;
      drawMeme();
    };
  }
});
// Charger la galerie au démarrage
fetch("/get_gallery").then(res => res.json()).then(data => {
  data.forEach(meme => addMemeToGallery(meme));
});