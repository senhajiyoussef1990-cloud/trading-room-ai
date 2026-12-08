# Trading Room AI — V6.1 Free

Laboratoire de trading crypto virtuel, hébergé sur Cloudflare Workers Free. Aucun compte d'exchange, argent réel, effet de levier ou abonnement payant ajouté.

- 6 agents multi-modèles, 3 marchés BTC/ETH/SOL en EUR.
- Portefeuille principal historique et six portefeuilles expérimentaux indépendants.
- Stratégie horaire déterministe : comparaison après frais, scan des 3 actifs après chaque clôture horaire.
- Portefeuille IA 10 minutes en pause par défaut (frais trop élevés pour cet horizon), réactivable avec `MAIN_SCALP=1`.
- Backtest 30/120 jours avec plus haut/plus bas des bougies, deux réglages comparés, seuil de réussite nécessaire après frais.
- Contrôles de risque, historique et arrêt distant authentifié.
- Tests reproductibles et GitHub Actions.

[Application](https://trading-room-ai.senhajiyoussef1990.workers.dev) · [Documentation et limites](cloud/README.md)

## Tests

```sh
node --check cloud/worker.mjs
node --test tests/*.test.mjs
```

Le déploiement automatique utilise `wrangler.jsonc`. Conserver la même base D1. Les résultats restent expérimentaux et ne garantissent pas la rentabilité. Le plan gratuit peut interrompre des invocations en cas de quota atteint.
