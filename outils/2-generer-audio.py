# ÉTAPE 2 — Transformer chaque phrase en fichier audio .mp3
#
# But : lire outils/phrases.json (créé par l'étape 1) et, pour chaque phrase,
# demander au service de voix de Microsoft Edge de la "lire". Le son reçu est
# enregistré dans audio/<langue>/<nom>.mp3.
#
# Installer la bibliothèque une seule fois :   python -m pip install edge-tts
# Lancer depuis le dossier du projet :         python outils/2-generer-audio.py
#
# Un fichier qui existe déjà n'est pas refait : on peut relancer le script
# après avoir ajouté un jeu, seuls les nouveaux sons sont créés.
# Pour refaire un son, supprimer son .mp3 puis relancer.

import asyncio
import json
import os

import edge_tts  # bibliothèque "texte -> parole" (voix en ligne de Microsoft Edge)

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FICHIER_PHRASES = os.path.join(RACINE, "outils", "phrases.json")
DOSSIER_AUDIO = os.path.join(RACINE, "audio")

# Une voix par langue. Pour changer de voix, changer le nom ici
# (liste des voix :  python -m edge_tts --list-voices).
VOIX = {
    "ar": "ar-SA-ZariyahNeural",
    "fr": "fr-FR-DeniseNeural",
    "en": "en-US-JennyNeural",
}
VITESSE = "-15%"  # un peu plus lent que la normale, pour les petits

# On ne lance pas plus de 6 demandes en même temps, pour ne pas surcharger le service.
limite = asyncio.Semaphore(6)


async def generer(phrase):
    """Crée le .mp3 d'une phrase. phrase = {"lang": "fr", "file": "fr/pick.mp3", "text": "Choisis un jeu"}"""
    chemin = os.path.join(DOSSIER_AUDIO, phrase["file"])
    os.makedirs(os.path.dirname(chemin), exist_ok=True)

    # Déjà fait ? On passe.
    if os.path.exists(chemin) and os.path.getsize(chemin) > 1000:
        return

    async with limite:
        # Jusqu'à 4 essais, car le service en ligne peut échouer de temps en temps.
        derniere_erreur = None
        for essai in range(4):
            try:
                voix = edge_tts.Communicate(phrase["text"], VOIX[phrase["lang"]], rate=VITESSE)
                await voix.save(chemin)
                print("cree :", phrase["file"])
                return
            except Exception as erreur:
                derniere_erreur = erreur
                await asyncio.sleep(2)
        print("ECHEC :", phrase["file"], derniere_erreur)


async def main():
    with open(FICHIER_PHRASES, encoding="utf-8") as f:
        phrases = json.load(f)
    # Toutes les phrases sont traitées en parallèle (6 à la fois au maximum).
    await asyncio.gather(*[generer(p) for p in phrases])
    print("Termine :", len(phrases), "phrases verifiees.")


asyncio.run(main())
