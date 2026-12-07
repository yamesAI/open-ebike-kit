# Guide de montage (français)

> Traduction assistée par machine, à faire relire par un locuteur natif. Version de référence :
> BUILD-GUIDE.md (anglais). Seule la partie sécurité est traduite ; le reste est une ébauche (STUB).
> Lisez SAFETY.fr.md d'abord. Cette conception doit être revue par une personne qualifiée avant
> toute construction ou utilisation. Non certifiée, aucune conformité revendiquée.

## Étapes de sécurité
1. Lisez SAFETY.fr.md en entier avant de commencer.
2. Câblage : posez d'abord le fusible et l'interrupteur principal ; gardez l'interrupteur COUPÉ ;
   vérifiez la polarité au multimètre avant chaque branchement ; vérifiez les niveaux de signal
   3,3 V et 5 V.
3. Fusible, câbles et connecteurs (valeurs de référence, à faire revoir par une personne
   qualifiée) : fusible 15 A prévu pour au moins 60 V CC (les fusibles à lame 32 V CC ne conviennent
   pas) ; câbles batterie 14 AWG (environ 2,1 mm²) de moins de 1 m ; connecteurs type XT60 ; signaux
   22-26 AWG. Ne jamais dimensionner pour les 100 A du contrôleur.
4. Dans VESC Tool : courant batterie max 4,58 A (250 W à 54,6 V), pas de régénération (0 A), et
   coupures en température MOSFET (70-85 °C) et moteur (80-100 °C) réglées.
5. Première mise sous tension, roue décollée du sol :
   - L'écran affiche OFF ; le bouton POWER passe en IDLE (le VESC doit répondre d'abord).
   - En pédalant : RUN, le moteur monte en douceur. À l'arrêt du pédalage : arrêt en une
     demi-seconde environ.
   - En serrant chaque frein en pédalant : le moteur s'arrête aussitôt. Débranchez un
     connecteur de frein (fil ouvert) : le moteur doit aussi s'arrêter (sécurité, normalement fermé).
   - Réglez IGNORE_MOTOR_TEMP=0 si un capteur de température moteur est monté (config.h ; la
     valeur par défaut est 1 pour cette nomenclature).
   - Débranchez l'ESP32 (ou son UART) moteur en marche : le moteur doit s'arrêter via le délai de
     l'app VESC.
   - Débranchez l'UART du VESC : FAULT « NO VESC », le moteur s'arrête. Éteindre puis rallumer pour
     effacer.
   - Avec le MPPT optionnel : chargeur présent -> CHARGE, pas de moteur pendant la charge.
   - Faites tourner la roue et comparez la vitesse à un compteur ou un GPS ; sinon corrigez paires de
     pôles, rapport de réduction et circonférence de roue.
6. Essai sur route seulement après une revue qualifiée, dans un lieu fermé et sûr, assistance
   niveau 1.

## Reste du guide
STUB : traduction à venir (impression des supports, montage mécanique, réglage VESC, flash du
firmware). Voir BUILD-GUIDE.md.
