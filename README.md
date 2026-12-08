# Trading Room AI — V7 Free

Laboratoire de trading crypto virtuel sur Cloudflare Workers Free. Aucun compte d'exchange, argent réel, effet de levier ou abonnement payant ajouté.

- Conseil consultatif de 6 agents multi-modèles : discussions successives, maximum 6 débats/jour.
- BTC, ETH, SOL en EUR. Deux portefeuilles horaires indépendants (24h et 48h), cinq anciens portefeuilles expérimentaux et historique du scalping.
- Backtest exploratoire 30/120 jours, calcul navigateur, deux fenêtres chronologiques.
- Évaluation des avis sur les mêmes occasions à horizon 24h après coûts.
- Contrôles de risque, historique et arrêt distant authentifié.
- Tests reproductibles et GitHub Actions.

[Application](https://trading-room-ai.senhajiyoussef1990.workers.dev) · [Documentation et limites](cloud/README.md)

```sh
node --check cloud/worker.mjs
node --test tests/*.test.mjs
```

Conserver la même base D1. Aucun rendement garanti. Les analyses et simulations peuvent être interrompues par les quotas gratuits ou par une panne.
