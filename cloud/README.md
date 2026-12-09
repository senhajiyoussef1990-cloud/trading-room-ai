# V9.2 FREE — Radar résilient

Jusqu'à deux lots Kraken de 60 paires toutes les cinq minutes (120 maximum, 455 paires en quatre scans sans panne). Les erreurs partielles sont visibles et les cotations non récupérées restent anciennes. Si Kraken échoue, le radar tente le ticker public 24h de Bitvavo et conserve un classement séparé de 15 marchés EUR, observation uniquement. Aucune cotation Bitvavo ne remplace un prix Kraken ou ne déclenche un ordre, même virtuel. Aucun abonnement ni clé ajoutés ; quotas et disponibilité réels à vérifier. Les erreurs HTTP 526 nécessitent une correction du certificat par l'opérateur du service distant ; ce changement ne désactive pas TLS.

---

# V9 FREE — portefeuille dynamique

Un huitième portefeuille expérimental indépendant (1 000 EUR virtuels) est ajouté. Les sept précédents sont conservés sans remise à zéro. Il sélectionne jusqu'à trois paires EUR hors BTC/ETH/SOL depuis le classement du radar à chaque heure éligible, en exigeant au moins sept jours de présence observée dans le catalogue (y compris les paires du premier relevé), 168 clôtures horaires consécutives, volume notionnel 24h ≥ 500 000 EUR, spread ≤ 0,15 %, momentum confirmé et volume de la dernière bougie clôturée ≥ 1,5 fois la médiane des 20 précédentes (≤ 12 fois), sans mouvement horaire excessif. Un nouveau relevé du ticker et la proximité de la dernière clôture sont exigés avant une entrée. Les seuils sont expérimentaux, non optimisés et ne constituent pas une probabilité de hausse.

Une position à la fois, maximum trois entrées par jour UTC, stop 1,2 %, objectif 3 %, durée 24h, frais et sizing du moteur horaire précédent. Une cotation publique spécifique par minute si position ouverte ; une absence de cotation bloque la sortie et indique la valorisation ancienne. Résultats cumulés par paire. La sauvegarde conditionnelle D1 et le checkpoint IA protègent aussi les entrées de ce portefeuille. Radar : priorité des nouvelles cotations pendant 48h au lieu de 24h, même fréquence et taille de lots. Le conseil de six agents reçoit les vérifications et les signaux du nouveau portefeuille ; ils peuvent déclencher une réunion anticipée dans le plafond existant de six débats/jour et une heure entre débats. Les votes restent consultatifs et leur benchmark 24h reste sur les actifs historiques. Aucun appel IA supplémentaire au-delà du plafond.

Nouveaux calculs bornés à trois historiques horaires par scan et un ticker spécifique par minute lorsqu'une position est ouverte. Quota CPU et déploiement réels à vérifier. Aucun abonnement ni clé privée. Toujours simulation uniquement.

---
# V8 FREE — radar d'observation

Le radar utilise uniquement des données publiques Kraken : catalogue des paires spot EUR avec country_code=BE et aclass_base=currency toutes les 15 minutes, cotations par lots tournants de 60 toutes les cinq minutes (priorité aux nouvelles paires, 15 max par lot). La couverture dépend du nombre de paires, de la disponibilité des sources et des limites Cloudflare. Une nouvelle paire est une paire apparue après le premier catalogue de référence, non une nouvelle création de jeton. Liste fiat/stablecoins exclue à titre indicatif. Le classement mesure des signaux non calibrés, pas des probabilités. Seuils expérimentaux : volume 24h minimum 100 000 EUR, spread maximum 0,3 %, deux observations espacées, exclusion des relevés anciens. Les nouvelles paires restent en observation ; aucun ordre, aucun ajout aux portefeuilles existants. Les six agents reçoivent les cinq premiers signaux et nouvelles paires en contexte consultatif. Table D1 distincte radar et cron indépendant ; les quotas et le temps CPU réel restent à mesurer. Aucun service payant ni clé privée. Aucun changement de mode vers le réel.

---
# V7 FREE — Conseil IA et recherche de rentabilité

Le scalping historique à 10 minutes est maintenu uniquement pour son historique et la clôture des éventuelles positions existantes. Aucune nouvelle entrée de ce portefeuille, y compris si MAIN_SCALP est défini. Les cinq anciens portefeuilles de laboratoire restent expérimentaux.

Deux portefeuilles horaires indépendants : standard (capital historique V6, stop 1,2 %, objectif 3 %, 24 h) et large (nouveau capital virtuel 1 000 EUR, stop 1,5 %, objectif 4,5 %, 48 h). Même signal mathématique, trois actifs analysés en parallèle après la clôture horaire, cotation rafraîchie avant entrée. Les positions et sorties sont simulées, avec les frais et le glissement existants ; les stops sont évalués chaque minute, sans garantie de prix. Aucun résultat n'est garanti.

Le conseil de six agents reprend les débats automatiques toutes les quatre heures, ou après un signal / une clôture horaire éligible. Limite six débats par jour UTC, une heure minimum entre débats. Les agents répondent successivement et voient les avis précédents ; trois familles de modèles avec repli Llama si nécessaire. Avis consultatifs sur 24h, jamais d'ordre. Réserve interne de 1800 unités/jour, estimation non mesurée, suspension en cas d'erreur de quota. L'IA reçoit les données horaires, les coûts, les positions et dernières transactions, et les résultats de ses avis déjà évalués. Aucun accès à un compte d'exchange.

L'évaluation du conseil compare sur les mêmes occasions le rendement théorique à 24h après frais, pour toutes les occasions vs celles approuvées par consensus, abstention = zéro. La cotation de référence est obtenue après le débat. Observations manquées comptées, statistiques séparées de l'ancien horizon 10 min. Ce n'est pas un portefeuille réel ni une preuve de performance, notamment en dessous de 100 observations. Les avis du gestionnaire des risques ne sont pas assimilés à des prévisions directionnelles. Les nouveaux avis ne modifient pas les paramètres de risque. 

Contrôle de pause vérifié avant entrée et au moment de la sauvegarde atomique D1, sur les deux portefeuilles horaires et les nouvelles entrées du labo historique. Le checkpoint de réservation IA n'enregistre pas les entrées encore non validées. La pause ferme les positions au prochain cours valide. Si une panne intervient pendant le débat, l'entrée mathématique non sauvegardée peut être abandonnée. 

Le moteur de backtest navigateur est généré depuis swing.mjs au lieu d'utiliser la représentation runtime des fonctions, susceptible d'être modifiée par le bundler. Le test de parité V6.1 est conservé. Tests de cycle V7 enregistrés et testés avec services simulés. L'offre gratuite et ses limites restent inchangées ; consommation et déploiement réels à vérifier. Les historiques existants restent conservés dans D1 selon leurs limites précédentes. Aucun transfert vers un compte réel, aucun achat, aucun abonnement. 

---

# V6.1 FREE — corrections

- **Frais pris en compte honnêtement.** Avec 0,4 % de frais et 0,03 % de glissement par côté, le réglage standard (stop 1,2 %, objectif 3 %) gagne environ +2,1 % net et perd environ −2,0 % net : il faut plus de 49 % de transactions gagnantes pour couvrir les frais. Le backtest affiche maintenant ce seuil.
- **Backtest plus réaliste.** Il utilise le plus haut et le plus bas de chaque bougie. Si le stop et l'objectif sont touchés dans la même bougie, le stop est compté en premier (hypothèse prudente). Les écarts d'ouverture au-delà du stop sont exécutés au prix d'ouverture.
- **Deux réglages comparés côte à côte** dans Labo > Tester V6 : standard (celui du moteur réel) et large (stop 1,5 %, objectif 4,5 %, 48 h, seuil d'environ 39 %). Ne retenir un réglage que s'il reste positif sur la période 2 (hors échantillon) et avec assez de transactions.
- **Moteur réel aligné sur le backtest.** Les trois actifs sont examinés une fois par heure, entre 1 et 15 minutes après la clôture de la bougie, et le signal le plus fort est retenu. Avant, un seul actif était examiné toutes les 20 minutes, parfois près d'une heure après la clôture.
- **Une seule copie du moteur.** Le tableau de bord reçoit le code de `cloud/swing.mjs` au lieu d'une copie collée ; un test vérifie que les deux donnent les mêmes résultats.
- **Portefeuille IA 10 minutes : nouvelles entrées désactivées par défaut.** Ses frais dépassent le mouvement moyen attendu en 10 minutes. Les sorties des positions existantes restent surveillées. Pour le réactiver : variable Cloudflare `MAIN_SCALP=1`. Cela économise aussi le quota Workers AI.
- 13 tests reproductibles. Toujours simulation uniquement, aucun résultat garanti.

# V6 FREE — audit et corrections

La V6 conserve le portefeuille principal scalping IA et les cinq portefeuilles du labo, et ajoute un **sixième portefeuille expérimental indépendant** de 1000 EUR, déterministe, sans IA. Il utilise des clôtures horaires, une moyenne 20 bougies et des conditions de momentum. Stop 1,2 %, objectif 3 %, durée maximale 24h, exposition 25 %, budget de risque théorique 0,35 %, maximum 3 entrées par jour. Ces paramètres sont des hypothèses à tester, pas une stratégie validée. (V6 ; voir V6.1 : examen horaire des trois actifs après clôture) ; les sorties sont surveillées au cron minute. La pause protège les nouvelles entrées du portefeuille horaire et du principal lors de la validation D1.

Le principal conserve ses règles historiques (10 min, stop 0,6 %, objectif 1,4 %) afin de comparer les approches sans modifier rétroactivement les résultats. Les débats multi-modèles sont limités à 6/jour (contre 24), minimum une heure entre débats, réserve interne de 1800 unités/jour ; les six agents restent disponibles mais le portefeuille horaire n'en dépend pas.

Le nouveau backtest est accessible dans Labo > Tester V6. Historique public Kraken jusqu'à 720 bougies clôturées, soit environ 30 jours en 1h ou 120 jours en 4h. La variante 4h n'est pas identique au moteur 1h. Deux fenêtres chronologiques 60/40, capital neuf dans chacune, coûts inclus, signaux calculés à partir des bougies précédentes, exécution et sortie aux ouvertures observées, sans simulation intrabougie. L'historique est demandé à la demande via un endpoint GET limité à trois actifs et deux intervalles, sans stockage de ces nouvelles bougies dans D1. Les anciennes archives minute sont transférées dans room_history_archive sans effacer l'historique et restent consultables. Les débats, l'historique de capital et les trades restent dans l'état principal : séparation complète à prévoir. Pas de preuve de respect du plafond CPU réel. Intervalle Wilson indicatif 95 % sur taux de réussite du portefeuille horaire, avertissement sous 100 transactions, hypothèse d'indépendance potentiellement violée ; aucun seuil ne suffit à garantir une rentabilité.

Le moteur horaire est isolé dans cloud/swing.mjs, les huit tests reproductibles sont dans tests/swing.test.mjs et GitHub Actions lance node --check et node --test à chaque push main/PR. La première exécution de la CI a réussi. Le moteur historique et son interface restent dans worker.mjs. Tests de cycle V6 sur doubles de D1/Kraken : migration, portefeuille indépendant, archivage et pause concurrente. Le déploiement Cloudflare et sa consommation CPU sont à vérifier. Aucun service payant ni ordre réel.

# V5 FREE — mise à jour

Objectif strict : rester sur Cloudflare Workers Free, sans API externe payante, sans abonnement et sans argent réel. Ne pas activer Workers Paid ni AI Gateway credits.

Les six agents utilisent trois familles : ATLAS/PULSE/TITAN Llama 3.1 8B FP8 fast, NOVA IBM Granite 4.0 H Micro, SHADOW/OMEGA Google Gemma 4 26B A4B. Le modèle réel utilisé est enregistré pour chaque réponse. En cas d'échec technique ou de format invalide d'un modèle alternatif, une seule tentative de secours Llama ; aucune tentative payante ni secours en cas d'erreur de quota reconnue. Une réponse non valide bloque le consensus. Les schémas de réponse natifs et Chat Completions sont pris en charge.

Plafond de 24 débats par jour UTC, réserve interne de 300 unités par débat, soit 7 200 unités max par jour. Il s'agit d'une estimation de prudence, pas d'un relevé officiel des neurones. 100 tokens de sortie max par appel (max_completion_tokens pour Gemma), prompts condensés, jusqu'à six appels initiaux et trois secours maximum par débat. En cas d'erreur de quota reconnue, appels IA suspendus jusqu'au lendemain UTC ; cotations et simulation restent programmées. Le quota réel partagé du compte Cloudflare est de 10 000 neurones/jour ; les requêtes échouent lorsqu'il est épuisé sur Free. Vérifier la consommation dans Cloudflare Workers AI. Les limites CPU de Workers Free continuent à s'appliquer.

Le moteur calcule désormais un régime de marché sur les clôtures disponibles (5, 15 et 60 minutes), un seuil de rentabilité indicatif net des frais et du glissement, et en transmet les valeurs aux agents. Les régimes sont descriptifs, ne déclenchent pas seuls un achat. Le portefeuille principal, les cinq stratégies, les anciens débats et les protections précédentes sont conservés.

Tests simulés : budget et changement de jour, six appels sur trois modèles, secours, rejet quota, régime, formats de réponse différents, migration et syntaxe. Les appels réels Granite et Gemma, la consommation de quota/CPU et le déploiement V5 restent à confirmer. Les actualités économiques et le sentiment social direct ne sont pas connectés.

Documentation officielle : https://developers.cloudflare.com/workers-ai/platform/pricing/ et https://developers.cloudflare.com/workers/platform/limits/.

---

# Trading Room AI Cloud V4.2

Simulation exclusivement. Même Worker et même base D1, migration additive de V2/V3/V4 : aucune remise à zéro du portefeuille principal ni des débats. BTC/EUR, ETH/EUR, SOL/EUR. Cron chaque minute, maximum 24 tentatives de débat par jour UTC, six appels Llama par débat. 1 000 EUR historiques, une position spot à la fois, sans levier. Frais hypothétiques 0,4 % et glissement 0,03 % par côté. Seuils expérimentaux, pas de garantie.

## Nouveautés V4
- ATLAS, NOVA, PULSE, SHADOW, TITAN et OMEGA : mêmes six agents et modèle, rôles distincts et historique des résultats.
- Cinq portefeuilles fantômes indépendants : momentum, cassure, retour à la moyenne, tendance et référence simple sans IA. Chacun commence à 1 000 EUR à la V4, avec les mêmes paramètres de risque et les mêmes cotations groupées Kraken. Ils n'affectent pas le portefeuille principal. Collecte minute, minimum 16 observations contiguës, pas de sélection automatique du meilleur.
- Evaluation à 10–12 min des avis sur rendements aller-retour théoriques après frais. Les approbations du risque ne sont pas des prédictions de prix ; la concordance est descriptive. Observations manquantes exclues. Mémoire des résultats incluse dans les prompts, sans réentraînement du modèle.
- Compteurs de cycles et d'erreurs observées, pas de garantie de détection des interruptions du runtime.

## V4.1
- Indice quotidien Bitcoin Fear & Greed d'Alternative.me (attribution dans l'interface), tentative de récupération toutes les six heures lors des débats, valeur ancienne rejetée après 48 h. Ce n'est pas un signal temps réel.
- Carnet Kraken, jusqu'à 10 niveaux de chaque côté, au moment du débat. Déséquilibre notionnel indicatif. Sources facultatives, aucune donnée inventée en cas d'erreur.
- Comparaison des mêmes occasions : rendement théorique à 10 minutes de toutes les occasions vs celles ayant conduit à un achat virtuel, attente = zéro. Ce n'est pas la performance effective du portefeuille.

## V4.2
- Backtest exploratoire calculé dans le navigateur iPhone, jusqu'à 360 bougies clôturées par actif collectées une fois par jour lorsque l'actif est débattu. Deux tranches 60/40, capital réinitialisé à 1000 EUR, aucun ajustement automatique des paramètres. Les signaux utilisent uniquement les clôtures précédentes ; exécution aux ouvertures des minutes, spread fixe 0,10 %, frais et glissement hypothétiques, sorties observées à la minute, clôture en fin de fenêtre. La deuxième période peut utiliser les bougies précédentes uniquement comme historique des indicateurs. Fenêtre trop courte pour valider la rentabilité. Pas de replay de LLM.
- Mémoire et graphiques réels seulement ; historique de marché borné, 100 trades principaux, 30 débats et 10 transactions récentes par stratégie, compteurs cumulés du laboratoire.

## Déploiement et contrôle
GitHub main → Cloudflare Workers, même URL : https://trading-room-ai.senhajiyoussef1990.workers.dev. Ne pas supprimer la base trading-room-ai-state. Vérifier le cron et le binding AI. Le tableau de bord est public en lecture seule. Pour commandes authentifiées : Cloudflare > Workers & Pages > trading-room-ai > Settings > Variables and Secrets > Add Secret BOT_CONTROL_TOKEN (valeur privée aléatoire 32+ caractères). Ne jamais mettre cette valeur dans GitHub ou le chat. Le bouton d'arrêt empêche les nouvelles entrées du portefeuille principal et les portefeuilles du labo s'arrêtent au prochain cycle observant la pause. La fermeture est virtuelle au prochain relevé valide, pas immédiate. BOT_PAUSED=1 permet la pause forcée. Cloudflare Access peut restreindre le tableau de bord. Aucun accès à un compte d'exchange.

## Validation et limites
Tests isolés V4/V4.1/V4.2 sur migration, signaux, stop, frais, sources, données périmées, benchmark, backtest sur tendance/marché plat/trous, syntaxe client/serveur. Trois scénarios complets V4.2 avec Kraken, D1 et IA simulés : six appels et sauvegarde ; pause concurrente ; erreur IA. Pas de test en production V4.2 confirmé. Workers Free impose notamment une limite CPU de 10 ms pour les crons ; rester sur Free, surveiller Observability. Le surcoût CPU de la V4.2 n'a pas été mesuré. Aucun abonnement activé. Pas d'actualités macro, de sentiment social direct, de données haute fréquence ou de trading réel. Aucun rendement garanti.
