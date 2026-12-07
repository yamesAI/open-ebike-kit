# SÉCURITÉ

> Traduction assistée par machine, à faire relire par un locuteur natif. La version de référence
> est SAFETY.md (anglais) ; en cas de différence, la version anglaise prévaut.

**Cette conception doit être revue par une personne qualifiée avant que quiconque la construise ou
l'utilise.** Elle n'est ni revue, ni testée sur matériel, ni certifiée, et ne revendique aucune
conformité légale ou normative. Construction et usage à vos propres risques.

## Risques électriques
- Une batterie lithium 13S se charge jusqu'à **54,6 V CC** (4,2 V par cellule). Traitez-la comme un
  danger : un court-circuit peut souder un outil, déclencher un incendie et brûler la peau. Utilisez
  des outils isolés, posez d'abord le fusible principal, travaillez interrupteur coupé et jamais sur
  une batterie en charge.
- Tous les interrupteurs, fusibles, relais et convertisseurs côté batterie doivent être prévus pour
  au moins 60 V CC.
- Le contrôleur doit être prévu pour 60 V ou plus (54,6 V en pleine charge plus une marge pour la
  régénération et les pics).
- Fusible, câbles et connecteurs : valeurs de référence (exemple seulement, **à faire revoir par une
  personne qualifiée**) : le courant batterie est limité à 4,58 A (250 W / 54,6 V). Exemple : fusible
  principal 15 A prévu pour au moins 60 V CC (beaucoup de fusibles automobiles à lame ne tiennent que
  32 V CC : ne conviennent pas) ; câbles batterie silicone 14 AWG (environ 2,1 mm²) pour moins de
  1 m ; connecteurs type XT60 (vérifier que le courant continu du fabricant est bien au-dessus du
  fusible) ; fils de signal 22-26 AWG. Règle : courant de service < fusible <= courant de décharge
  continu du BMS, et fusible < calibre du câble et du connecteur. Ne jamais dimensionner fusible ou
  câble pour les 100 A du contrôleur.
- Limite de puissance : le courant batterie est limité à 4,58 A, donc la puissance d'entrée reste à
  250 W ou moins à 54,6 V. Réglez-le dans VESC Tool ; la limite de l'ESP32 n'est qu'une seconde
  couche.

## Batterie lithium et incendie
- Utilisez des cellules et un BMS de provenance traçable. Le BMS doit protéger contre la surcharge,
  la décharge profonde, la surintensité et le court-circuit. Ne le contournez jamais.
- Chargez uniquement avec le chargeur prévu ou un MPPT réglé à 54,6 V (CV) et à un courant ne
  dépassant pas la limite de charge du BMS, sur une surface non inflammable, sous surveillance, loin
  des sorties et des lieux de sommeil.
- N'utilisez plus une batterie gonflée, chaude, odorante, qui fuit, qui a subi un choc ou a été
  mouillée.
- Stockez et chargez à température ambiante. Prévoyez un plan incendie : un feu de lithium peut
  reprendre ; appelez les secours.
- Expédition : les batteries lithium exigent des essais UN 38.3 (par ex. aux États-Unis
  49 CFR 173.185). À faire revoir par une personne qualifiée.

## Points réglementaires (pas un avis juridique ; à faire revoir par une personne qualifiée)
- **EN 15194** (VAE de l'UE) sert uniquement de référence : 250 W de puissance nominale continue,
  assistance réduite puis coupée à 25 km/h, ou plus tôt si le cycliste cesse de pédaler. Son domaine
  d'application indique « jusqu'à 48 V CC inclus » ; une batterie 13S fait 48 V nominal mais 54,6 V
  en pleine charge, la question reste ouverte.
- **Mexique** : les règles pour vélos électriques et kits de conversion n'ont pas été vérifiées. À
  vérifier.
- États-Unis, Brésil et autres régions : voir la note de recherche ; chacune doit être revue par une
  personne qualifiée.
- Pas d'accélérateur et pas de régénération en v1.

## Mécanique
- Un moteur-moyeu exerce un couple sur les pattes : utilisez des bras de couple et vérifiez que le
  cadre et les pattes supportent un moteur. Vérifiez que les freins suffisent pour le poids et la
  vitesse ajoutés.
- Les supports imprimés de cad/ ne sont pas testés en charge. N'utilisez pas de pièces imprimées
  pour des charges structurelles. Imprimez en PETG ou ASA (pas en PLA : il ramollit au soleil et près
  d'un contrôleur chaud). Le boîtier ne porte que le contrôleur ; ce n'est pas une pièce
  structurelle.

## Firmware
- Les coupures de sécurité ne dépendent jamais du tableau de bord optionnel Raspberry Pi Zero 2 W
  (Linux). Il ne fait que lire une ligne de télémétrie à sens unique ; toutes les coupures se font
  sur l'ESP32 ou le Pico 2 et sur le VESC. Le chiffre « CO2 économisé » est une estimation
  (docs/TELEMETRY.md).
- Le firmware n'est pas testé sur matériel. Premiers essais roue décollée du sol.
- Les contacteurs de frein sont normalement fermés et coupent le moteur immédiatement : un fil
  ouvert ou un levier débranché est lu comme un freinage (0 A). Arrêter de pédaler coupe le moteur
  en une demi-seconde environ. Les coupures reposent sur le logiciel, qui peut faillir : les freins
  mécaniques doivent toujours pouvoir arrêter le vélo moteur à pleine puissance. Un watchdog
  matériel sur l'ESP32 ou le Pico 2 redémarre la carte si la boucle principale se fige ; le délai
  de l'app VESC est une seconde couche.
- Réglez IGNORE_MOTOR_TEMP=0 si un capteur de température moteur est monté (config.h ; la valeur
  par défaut est 1 pour cette nomenclature) et activez la coupure thermique moteur dans le VESC.
