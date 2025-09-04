Générateur de Mèmes

1. Description
   Ce projet est un générateur de mèmes en ligne développé en Python avec Flask et une interface en HTML, CSS et JavaScript.
   Il permet de créer, modifier et gérer des mèmes de manière simple et rapide.
   L'application est responsive, donc utilisable sur ordinateur et mobile.

2. Fonctionnalités principales

- Upload d'image : importer une image depuis l'ordinateur et l'afficher automatiquement dans le canevas.
- Ajout de texte : texte en haut et en bas de l'image.
- Déplacement du texte : glisser-déposer du texte sur l'image.
- Aperçu en temps réel : les modifications apparaissent immédiatement.
- Redimensionnement du texte via un slider.
- Galerie : historique des mèmes créés, affichés sous forme de miniatures carrées.
- Edition : cliquer sur un ancien mème pour le modifier sans perdre l'original.
- Suppression : possibilité de supprimer un mème de la galerie.
- Téléchargement : enregistrer le mème sur l'ordinateur.
- Partage : partager le mème via les réseaux sociaux si le navigateur le supporte.

3. Technologies utilisées

- Python 3 + Flask pour le serveur web et la gestion de la galerie.
- HTML5, CSS3 et JavaScript pour l'interface utilisateur interactive.
- Canvas HTML5 pour l'affichage et l'édition des images en temps réel.
- JSON pour le stockage des mèmes (fichier memes.json).
- LocalStorage pour la sauvegarde temporaire côté navigateur.

4. Installation et exécution

Pré-requis :

- Python 3 installé sur votre machine.
- Navigateur moderne (Chrome, Firefox, Edge).

Étapes :

1. Décompresser le projet Generateur_de_memes.zip
2. Installer Flask :
   pip install flask
3. Lancer le serveur Flask :
   python app.py
4. Ouvrir le navigateur et accéder à l'adresse :
   http://127.0.0.1:5000

5. Structure du projet

Generateur_de_memes/

- app.py (serveur Flask)
- memes.json (sauvegarde des mèmes)
- README.md (documentation)
- templates/
  - index.html (interface utilisateur)
- static/
  - css/
    - styles.css (feuille de styles)
  - js/
    - app.js (script principal)
