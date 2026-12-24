# Outils de fabrication des sons

Ces fichiers ne font **pas** partie du jeu : le site n'en a pas besoin pour fonctionner.
Ils servent uniquement à fabriquer les fichiers `.mp3` du dossier `audio/`.

## Le principe

```
index.html  ──(étape 1, Node.js)──>  outils/phrases.json  ──(étape 2, Python)──>  audio/ar, audio/fr, audio/en
 (les textes)                         (la liste des phrases)                        (les fichiers .mp3)
```

| Fichier | Langage | Rôle |
|---|---|---|
| `1-extraire-phrases.js` | Node.js | lit les textes dans `index.html` et écrit la liste `phrases.json` |
| `phrases.json` | — | la liste : pour chaque phrase, sa langue, son texte et son nom de fichier |
| `2-generer-audio.py` | Python | envoie chaque phrase au service de voix (edge-tts) et enregistre le `.mp3` |

## Refaire ou compléter les sons

Depuis le dossier du projet :

```
python -m pip install edge-tts
node outils/1-extraire-phrases.js
python outils/2-generer-audio.py
```

- Les sons déjà présents ne sont pas refaits : seuls les sons manquants sont créés.
- Pour refaire un son précis, supprimer son `.mp3` puis relancer l'étape 2.
- Pour changer de voix, modifier `VOIX` dans `2-generer-audio.py`, supprimer le dossier de la langue dans `audio/`, puis relancer.

## Comment le jeu retrouve un son

Dans `index.html`, la fonction `say("q_colors_0")` joue le fichier `audio/<langue>/q_colors_0.mp3`.
Le nom du fichier est construit de la même façon dans le jeu et dans l'étape 1 :

- `q_<jeu>_<numéro>` : la question pour l'élément numéro N du jeu (ex. `q_animals_0` = « Où est le chat ? »)
- `cat_<jeu>` : le nom du jeu (ex. `cat_colors` = « Les couleurs »)
- `pick`, `mode`, `retry`, `bravo0`…`bravo2`, `win`, `win1`, `win2`, `chooselang` : les phrases générales

## Remarque sur les voix

Les voix viennent du service en ligne de Microsoft Edge, via la bibliothèque gratuite `edge-tts`.
C'est adapté à un projet d'étude. Pour un usage commercial, il faudrait vérifier la licence
ou utiliser un service de synthèse vocale payant, ou de vraies voix enregistrées.
