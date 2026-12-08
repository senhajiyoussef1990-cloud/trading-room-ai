# Trading Room AI Cloud V3

Simulation uniquement, BTC/EUR, ETH/EUR, SOL/EUR. Portefeuille initial historique : 1 000 EUR. Le même Worker et la même base D1 sont conservés. Migration additive des données V2, pas de réinitialisation. Les anciennes positions et transactions sans actif sont BTC. Le graphique commence lors de la V3 ; aucun historique artificiel.

## Moteur
- Cron chaque minute : un appel ticker groupé Kraken pour les 3 actifs, vérification des positions, et un enregistrement de graphique toutes les cinq minutes (144 échantillons, environ 12 h).
- Une seule position spot à la fois, sans levier. Frais hypothétiques 0,4 % par côté, glissement 0,03 % par côté pour les nouvelles positions. Le glissement réel et les frais réels ne sont pas connus.
- 6 appels Llama distincts par débat ; modèle partagé, instructions et rôles distincts. Trois avis indépendants, contradicteur, risques avec veto, directeur. Comparaison des actifs et des 3 dernières transactions clôturées. Aucun flux d'actualités ni de sentiment social.
- 24 tentatives de débat par jour UTC maximum, intervalle minimum 15 minutes, débat horaire ou mouvement significatif. Bougies de l'actif sélectionné uniquement. Rotation des actifs si pas de signal.
- Après accord, nouvelle cotation, contrôle du spread, de la fraîcheur, de l'écart de prix et des limites de risque. Pas de nouvelle entrée si erreur ou réponse non conforme.
- Historique : 30 débats et 100 transactions conservés. Statistiques des votes et résultats associés, non preuve de compétence individuelle.
- Graphiques et interface iPhone, export CSV, alertes de données anciennes.

## Déploiement
Le dépôt est relié à Cloudflare Workers. Les nouveaux commits sur main déclenchent un déploiement si l'intégration reste active. Ne pas supprimer ni recréer la base D1 trading-room-ai-state. Le fichier wrangler.jsonc garde la configuration existante. Vérifier la même base et le cron après déploiement.
URL : https://trading-room-ai.senhajiyoussef1990.workers.dev

## Contrôle distant
Le tableau de bord est public en lecture seule par défaut. Pour activer les commandes, dans Cloudflare : Workers & Pages > trading-room-ai > Settings > Variables and Secrets > Add > type Secret, nom BOT_CONTROL_TOKEN, valeur aléatoire privée (24 caractères minimum, 32+ recommandé). Déployer. Ne jamais coller le secret dans GitHub ou dans une conversation.
Dans l'onglet Contrôles de l'application, saisir ce secret pour Arrêt des entrées ou Reprendre. L'arrêt est persistant en D1 et bloque atomiquement la validation de nouvelles positions ; une position existante est fermée virtuellement au prochain relevé valide. Ce n'est pas un arrêt instantané et le cron continue à surveiller. Une variable BOT_PAUSED=1 permet aussi de forcer la pause côté Cloudflare ; la supprimer pour autoriser la reprise.
Pour arrêter toutes les invocations, désactiver le cron (attention aux futurs déploiements). Cloudflare Access peut restreindre le tableau de bord ; ne pas exposer de secrets ni utiliser de vrais fonds.

## Tests et limites
12 assertions unitaires (cotations, migration, veto, format, entrée ETH, mauvais actif, pause, données anciennes, spread, historique et bougies), puis 3 scénarios de cycle complet avec Kraken, IA et D1 simulés. Syntaxe JS client et serveur vérifiée sur le code V3 ; dernière correction serveur parsée lors des tests. Aucune vérification live de la V3 ni de la consommation CPU réelle. Le plan gratuit comporte des quotas, dont 10 ms CPU par cron, et les services peuvent échouer. Ne pas passer à Workers Paid sans décision explicite. Aucun rendement attendu ni garanti. Le suivi à la minute n'est pas du scalping haute fréquence ; stops évalués aux relevés et non en continu. Aucun ordre réel, aucun accès à un compte d'exchange.
