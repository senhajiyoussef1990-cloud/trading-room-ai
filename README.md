# Trading Room AI — V9 Free

Laboratoire de trading crypto virtuel sur Cloudflare Workers Free. Aucun compte d'exchange, argent réel, effet de levier ou abonnement payant ajouté.

- Conseil consultatif de 6 agents multi-modèles : discussions successives, maximum 6 débats/jour.
- Radar Kraken EUR, lots de 60 toutes les cinq minutes, nouvelles cotations prioritaires pendant 48h.
- Deux portefeuilles horaires BTC/ETH/SOL (24h et 48h), cinq anciens portefeuilles expérimentaux et un portefeuille dynamique indépendant sur d'autres paires EUR.
- Portefeuille dynamique : historique minimal de sept jours, filtres de volume, de spread et de momentum ; résultats cumulés par paire.
- Backtest exploratoire 30/120 jours pour les profils horaires historiques ; le portefeuille dynamique nécessite sa propre validation prospective.
- Contrôles de risque, historique et arrêt distant authentifié.
- Tests reproductibles et GitHub Actions.

[Application](https://trading-room-ai.senhajiyoussef1990.workers.dev) · [Documentation et limites](cloud/README.md)

```sh
node --check cloud/worker.mjs
node --test tests/*.test.mjs
```

Conserver la même base D1. Aucun rendement garanti. Les analyses et simulations peuvent être interrompues par les quotas gratuits ou par une panne.
