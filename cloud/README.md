# Trading Room AI Cloud V2

Simulation uniquement, BTC/EUR, capital virtuel 1000 EUR. Aucun secret d’exchange ni ordre réel. Le Worker surveille Kraken à chaque cron (une minute, sans garantie de ponctualité). Débats sur signal ou toutes les heures, 24 tentatives au maximum par jour UTC, 6 appels Llama distincts par débat. Agents 1–3 indépendants, puis contradiction, risques, directeur. Modèle partagé, instructions distinctes. Les agents économie et sentiment ne disposent que des données Kraken : pas d’actualités ni de réseaux sociaux. En cas d’erreur IA, aucune nouvelle position. Positions et historique récents persistants dans D1. Les frais simulés sont 0,4 % par côté, non vérifiés pour un compte particulier. Pas d’effet de levier. Stops vérifiés seulement lors des relevés.

## Déploiement depuis iPhone

1. Ouvrir https://dash.cloudflare.com/ et créer un compte gratuit Workers Free.
2. Workers & Pages → Create application → GitHub. Autoriser uniquement le dépôt `senhajiyoussef1990-cloud/trading-room-ai`.
3. Choisir le dépôt et la branche `main`. Nom du Worker : `trading-room-ai`. Racine du projet : `/`. Build command vide, deploy command `npx -y wrangler deploy`.
4. Save and Deploy. Le fichier wrangler.jsonc configure Workers AI, D1 et le cron. Vérifier les bindings AI/DB et la présence du cron. Si D1 n'est pas créé automatiquement, le créer dans le tableau de bord puis renseigner son database_id dans wrangler.jsonc avant de redéployer.
5. Ouvrir l’URL workers.dev fournie, dans Safari → Partager → Sur l’écran d’accueil. Vérifier que la date du dernier relevé évolue et qu’un débat IA est enregistré.

## Arrêt et confidentialité

Pour suspendre le moteur, désactiver son cron dans Cloudflare (une modification de déploiement peut le réactiver). Le tableau de bord virtuel est public en lecture seule par défaut ; activer Cloudflare Access pour le restreindre à son compte. Aucun accès utilisateur permettant de modifier les positions via le navigateur. Les données de la V1 locale ne sont pas importées.

## Limites

Workers Free limite CPU, appels et IA ; rester sur Free, surveiller les quotas. Une minute n’est pas du scalping haute fréquence. Pas de garantie de disponibilité, de rentabilité ni d’exécution au prix affiché. Les fonctions de simulation ont passé 5 assertions isolées ; déploiement, Kraken et appels IA réels non testés. Aucun argent réel.
