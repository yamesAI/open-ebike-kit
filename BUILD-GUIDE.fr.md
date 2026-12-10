# Guide de montage (français) v1

> **Lisez [SAFETY.fr.md](SAFETY.fr.md) d'abord.** Cette conception doit être revue par une personne qualifiée avant toute construction ou utilisation. Non certifiée, aucune conformité revendiquée.
>
> Traduction assistée par machine, relecture par des locuteurs natifs bienvenue. Version de référence : [BUILD-GUIDE.md](BUILD-GUIDE.md) (anglais) · [Español](BUILD-GUIDE.es.md).

## En un coup d'œil

- **Objectif :** Construire un vélo à assistance électrique de 250 W fiable et abordable à partir de pièces génériques disponibles dans la plupart des pays.
- **Parcours le plus simple (montage de base) :** Filtrez [BOM.csv](BOM.csv) sur `category=core` (lignes 1, 2, 4–11, 14–16 ; remplacez la ligne 6 par la 17 pour un Pico 2). Laissez la charge solaire (lignes 12–13) et le tableau de bord Pi Zero (lignes 18–21) pour une fois le montage de base validé.
- **Étapes :** (1) Imprimer les supports → (2) Montage mécanique → (3) Câblage → (4) Réglage VESC → (5) Flash ESP32/Pico 2 → (6) Contrôles roue décollée du sol → (7) Essai sur route.

## 0. Avant de commencer
- **Pièces :** Voir [BOM.csv](BOM.csv). Utilisez les colonnes `spec`, `sourcing_tier` et `local_equivalent` pour trouver des pièces dans votre pays (ateliers vélo, fournisseurs solaires/VE, magasins d'électronique ou services d'impression 3D). Les prix et liens sont des repères relevés le 2026-12-07, pas des offres.
- **Outils :** Clés Allen, outils de roue, pince à sertir, fer à souder, multimètre, gaine thermorétractable, imprimante 3D (ou service local), un PC avec VESC Tool et PlatformIO (VS Code ou CLI).

## 1. Imprimer les supports
Ouvrez chaque fichier dans [cad/](cad/) avec OpenSCAD, réglez les paramètres en haut (diamètre du cintre, diamètre du tube, dimensions du contrôleur), faites le rendu, exportez en STL et imprimez en **PETG ou ASA** (n'utilisez pas de PLA : il ramollit au soleil et près d'un contrôleur chaud).
- `display_mount.scad` : `bar_d` = diamètre du cintre.
- `controller_box.scad` : réglez `ctrl_l/w/h` selon votre contrôleur ; imprimez `part="base"` et `part="lid"`.
- `pas_bracket.scad` : `tube_d` et `offset_z` pour placer le capteur à 1–3 mm des aimants.

## 2. Montage mécanique
1. Remplacez la roue arrière par la roue à moteur moyeu. Montez des bras de couple (*torque arms*). Faites courir le câble moteur le long de la base avec assez de mou pour démonter la roue.
2. Installez le disque d'aimants PAS sur le pédalier (côté boîtier) et le support du capteur sur le cadre.
3. Montez des capteurs de frein normalement fermés (NF) (ou recâblez les leviers du kit en NF) : fermés vers GND au repos ; un fil ouvert ou un connecteur débranché doit être lu comme un freinage.
4. Fixez la batterie et le boîtier contrôleur bas et au centre ; sanglez le boîtier au cadre.
5. Serrez le support d'écran sur le cintre.

## 3. Câblage
Suivez [docs/WIRING.md](docs/WIRING.md). Fusible, câbles et connecteurs (valeurs de référence, exemple uniquement, **à faire revoir par une personne qualifiée**) : le courant batterie est limité à **4,58 A** (250 W / 54,6 V). Exemple : fusible principal **15 A** prévu pour au moins **60 V CC** (les fusibles à lame automobiles 32 V CC ne conviennent pas) ; câbles batterie en silicone **14 AWG** (~2,1 mm²) de moins de 1 m ; connecteurs type **XT60** (vérifiez que leur courant continu dépasse largement le fusible) ; fils de signal **22–26 AWG**. Règle : `courant de service < fusible <= courant continu du BMS` et `fusible < courant admissible des câbles et connecteurs`. Ne jamais dimensionner pour les 100 A du contrôleur.

Posez d'abord le fusible et l'interrupteur principal, gardez l'interrupteur **COUPÉ** et vérifiez la polarité au multimètre avant chaque branchement. Vérifiez les niveaux de signal 3,3 V contre 5 V.

## 4. Réglage du contrôleur (VESC)
Flashez le firmware VESC officiel (non modifié) et configurez-le avec VESC Tool en suivant [docs/VESC-CONFIG.md](docs/VESC-CONFIG.md), roue décollée du sol. Le mode FOC et la régénération du contrôleur listé ne sont pas vérifiés (absents de l'annonce) : confirmez-les dans VESC Tool. Réglez le courant batterie max à **4,58 A**, la régénération à `0 A`, et les coupures en température MOSFET (70–85 °C) et moteur (80–100 °C).

## 5. Flasher l'ESP32
```bash
cd firmware
pio test -e native      # tests de logique sur votre PC
pio run -e esp32dev -t upload
```
Modifiez d'abord [firmware/src/config.h](firmware/src/config.h) : broches, paires de pôles, circonférence de roue et rapport de réduction.

## 5b. Variante Raspberry Pi (optionnelle)
- **Pico 2 à la place de l'ESP32 :** Câblez selon [docs/WIRING.md](docs/WIRING.md) (variante Raspberry Pi), puis exécutez `pio run -e pico2 -t upload` (maintenez BOOTSEL lors du premier branchement). Même logique et mêmes tests.
- **Tableau de bord Pi Zero 2 W :** Imprimez `cad/pi_zero_case.scad` (base et `part="lid"`). Sur Raspberry Pi OS activez le port série (`raspi-config` : console de connexion série NON, matériel série OUI), copiez `dashboard/`, exécutez `pip install -r requirements.txt` puis `python3 dash.py --port /dev/serial0`. Il affiche vitesse, batterie, niveau d'assistance, apport solaire et journal CSV avec estimation du CO2 évité (méthode et sources dans [docs/TELEMETRY.md](docs/TELEMETRY.md) ; réglez `--grid-share` et `--displaced-share`). Alimentez le Pi avec son propre régulateur 5 V (ligne 21 de la nomenclature), jamais depuis le convertisseur de l'ESP32/Pico.
- **Sécurité Raspberry Pi OS :** Choisissez un mot de passe non par défaut ; laissez SSH et Wi-Fi coupés s'ils sont inutilisés (le tableau de bord n'a besoin d'aucun réseau). Voir https://www.raspberrypi.com/documentation/computers/configuration.html
- **Isolation de sécurité :** Le tableau de bord est purement informatif. Tous les contrôles de la section 6 doivent réussir lorsqu'il est débranché.

## 6. Liste de contrôle de première mise sous tension (roue décollée du sol)
- L'écran affiche `OFF` ; le bouton `POWER` passe en `IDLE` (le VESC doit répondre d'abord).
- En pédalant : `RUN`, le moteur monte en douceur. À l'arrêt du pédalage : arrêt en une demi-seconde environ.
- En serrant chaque frein en pédalant : le moteur s'arrête aussitôt. Débranchez un connecteur de frein (fil ouvert) : le moteur doit aussi s'arrêter (sécurité, normalement fermé).
- `UP`/`DOWN` modifie la puissance ; niveau `0` = aucune assistance.
- Débranchez l'UART du VESC : `FAULT "NO VESC"`, le moteur s'arrête. Éteindre puis rallumer pour effacer.
- Avec le MPPT optionnel : chargeur présent → `CHARGE`, pas de moteur pendant la charge (également autorisé sur batterie déchargée sous 39 V).
- Dans VESC Tool, confirmez le courant batterie max à **4,58 A** et les coupures température MOSFET. Réglez `IGNORE_MOTOR_TEMP=0` si un capteur de température moteur est monté (`config.h` ; valeur par défaut `1` pour cette nomenclature) et activez la coupure température moteur VESC. Laissez `1` sans capteur.
- Débranchez l'ESP32 (ou son UART) moteur en marche : le moteur doit s'arrêter via le délai de l'app VESC.
- Faites tourner la roue et comparez la vitesse à un compteur ou un GPS ; sinon corrigez paires de pôles, rapport de réduction et circonférence de roue (sinon la décroissance à 25 km/h est fausse).

## 7. Essai sur route
Seulement après une revue qualifiée. Commencez dans un lieu fermé et sûr, assistance niveau 1.
