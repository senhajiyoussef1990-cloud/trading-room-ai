# Trading Room AI — V6 Free

Laboratoire de trading crypto virtuel, hébergé sur Cloudflare Workers Free. Aucun compte d'exchange, argent réel, effet de levier ou abonnement payant ajouté.

- 6 agents multi-modèles, 3 marchés BTC/ETH/SOL en EUR.
- Portefeuille principal historique et six portefeuilles expérimentaux indépendants.
- Nouvelle stratégie horaire déterministe : comparaison après frais, durée jusqu'à 24h.
- Backtest exploratoire 30/120 jours, calcul navigateur, deux fenêtres chronologiques.
- Contrôles de risque, historique et arrêt distant authentifié.
- Tests reproductibles et GitHub Actions.

[Application](https://trading-room-ai.senhajiyoussef1990.workers.dev) · [Documentation et limites](cloud/README.md)

## Tests

```sh
node --check cloud/worker.mjs
node --test tests/*.test.mjs
```

Le déploiement automatique utilise `wrangler.jsonc`. Conserver la même base D1. Les résultats restent expérimentaux et ne garantissent pas la rentabilité. Le plan gratuit peut interrompre des invocations en cas de quota atteint.
