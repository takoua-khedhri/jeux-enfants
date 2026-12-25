// ÉTAPE 1 — Extraire toutes les phrases à dire, à partir de index.html
//
// But : ne pas recopier les phrases à la main. Les textes (questions, "Bravo",
// noms des jeux…) sont déjà écrits dans index.html, dans les objets T et DATA.
// Ce script les lit et fabrique la liste complète dans outils/phrases.json.
//
// Lancer depuis le dossier du projet :   node outils/1-extraire-phrases.js

const fs = require("fs");
const path = require("path");

const racine = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(racine, "index.html"), "utf8");

// 1) On découpe la partie "données" du JavaScript de la page :
//    elle commence à "const LANGS" et finit juste avant la partie "État".
const debut = html.indexOf("const LANGS");
const fin = html.indexOf("// ---------- État");
const codeDonnees = html.slice(debut, fin);

// 2) On exécute ce morceau de code pour récupérer les objets T (textes) et DATA (éléments des jeux).
const { T, DATA } = new Function(codeDonnees + "; return { T, DATA };")();

// 3) On construit la liste : pour chaque langue, chaque phrase reçoit un nom de fichier.
//    Ces noms sont les mêmes que ceux utilisés par la fonction say() dans index.html.
const phrases = [];
for (const langue of ["ar", "fr", "en"]) {
  const t = T[langue];
  const ajouter = (cle, texte) => phrases.push({ lang: langue, file: `${langue}/${cle}.mp3`, text: texte });

  // Phrases générales
  ajouter("pick", t.pick);       // "Choisis un jeu"
  ajouter("mode", t.mode);       // "Un joueur, ou deux joueurs ?"
  ajouter("retry", t.retry);     // "Essaie encore"
  ajouter("win", t.win);         // "Bravo ! Tu as gagné !"
  ajouter("win1", t.win1);       // "Le joueur un a gagné !"
  ajouter("win2", t.win2);       // "Le joueur deux a gagné !"
  t.bravo.forEach((texte, i) => ajouter("bravo" + i, texte));
  ajouter("chooselang", { ar: "اِخْتَرِ اللُّغَة", fr: "Choisis la langue", en: "Choose the language" }[langue]);

  // Consignes des autres styles de jeux
  ajouter("shadow", t.shadow);   // "À qui est cette ombre ?"
  ajouter("count", t.count);     // "Compte ! Combien y en a-t-il ?"
  ajouter("odd", t.odd);         // "Trouve l'image différente"
  ajouter("memory", t.memory);   // "Trouve les deux images pareilles"
  DATA.colors.forEach((c, i) => ajouter(`b_colors_${i}`, t.balloon.replace("{x}", c[langue])));   // "Éclate le ballon rouge !"
  DATA.numbers.forEach((n, i) => ajouter(`n_${i}`, n[langue]));                                    // "un", "deux"… (dit après avoir compté)

  ajouter("puzzle", t.puzzle);   // "Complète le puzzle"
  // Le nom dit à voix haute quand l'enfant a trouvé : "C'est l'éléphant !"
  for (const jeu of ["animals", "transport", "fruits"])
    DATA[jeu].forEach((element, i) => ajouter(`name_${jeu}_${i}`, t.name.replace("{x}", element[langue])));

  // Nom de chaque jeu : cat_colors, cat_animals…
  for (const jeu in t.cats) ajouter("cat_" + jeu, t.cats[jeu]);

  // Une question par élément : q_colors_0 = "Où est la couleur rouge ?", etc.
  for (const jeu of ["colors", "animals", "transport", "shapes", "numbers", "fruits"]) {
    const modele = t.q[jeu] || t.q.def;            // ex. "Où est {x} ?"
    DATA[jeu].forEach((element, i) => ajouter(`q_${jeu}_${i}`, modele.replace("{x}", element[langue])));
  }

  // Les lettres : alphabet arabe pour l'arabe, alphabet latin pour le français et l'anglais
  const lettres = langue === "ar" ? DATA.lettersAr : DATA.lettersLatin;
  lettres.forEach((lettre, i) => ajouter(`q_letters_${i}`, t.q.letters.replace("{x}", lettre[langue])));
}

fs.writeFileSync(path.join(__dirname, "phrases.json"), JSON.stringify(phrases, null, 1));
console.log(phrases.length + " phrases écrites dans outils/phrases.json");
