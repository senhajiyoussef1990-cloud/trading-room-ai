# V6 FREE — audit et corrections

La V6 conserve le portefeuille principal scalping IA et les cinq portefeuilles du labo, et ajoute un **sixième portefeuille expérimental indépendant** de 1000 EUR, déterministe, sans IA. Il utilise des clôtures horaires, une moyenne 20 bougies et des conditions de momentum. Stop 1,2 %, objectif 3 %, durée maximale 24h, exposition 25 %, budget de risque théorique 0,35 %, maximum 3 entrées par jour. Ces paramètres sont des hypothèses à tester, pas une stratégie validée. Un actif est examiné toutes les 20 minutes en rotation si le portefeuille est à plat ; les sorties sont surveillées au cron minute. La pause protège les nouvelles entrées du portefeuille horaire et du principal lors de la validation D1.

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
