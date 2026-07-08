# Guide d'implémentation – Projet Build & Run ServiceNow

## 1. Contexte

Le client possède déjà une application ServiceNow ITSM avec gestion d'incidents. La mission consiste à assurer le RUN tout en livrant des améliorations BUILD sans casser l'existant.

## 2. Problèmes ciblés

- Les incidents critiques sont parfois mal priorisés.
- Les tickets sont parfois envoyés au mauvais groupe.
- Les clôtures manquent parfois de notes exploitables.
- Les changements RUN ne sont pas toujours audités.
- Les intégrations peuvent ralentir les Business Rules si elles sont appelées directement.

## 3. Solution proposée

Créer un module `ARRA Incident Operations` composé de :

- un Script Include centralisé ;
- deux Business Rules propres et lisibles ;
- une table d'audit RUN ;
- une table outbox d'intégration ;
- une API REST de diagnostic ;
- un scheduled job d'escalade ;
- une stratégie ATF.

## 4. Stratégie Build

- Développer en scoped app.
- Séparer la logique métier dans un Script Include.
- Éviter les appels REST directs dans les Business Rules synchrones.
- Ajouter des logs et audits exploitables.
- Protéger les tables custom par rôles.

## 5. Stratégie Run

- Surveiller les incidents P1/P2 actifs.
- Créer un audit sur les décisions automatiques.
- Prévoir une file d'attente outbox pour rejouer les intégrations en erreur.
- Fournir une API de diagnostic aux équipes support.

## 6. Plan de test

- Tests unitaires locaux pour la logique de triage.
- Tests ATF pour les scénarios ServiceNow.
- Tests manuels sur un clone ou une instance de dev.
- Revue des impacts sur règles existantes.

## 7. Plan de livraison

1. Instance DEV : développement et tests.
2. Instance TEST/UAT : validation métier.
3. Pré-production : test de non-régression.
4. Production : déploiement via Change Request.
5. Hypercare : surveillance des logs, audits et outbox.

## 8. Ce que je dirais en entretien

“Pour une mission Build & Run, je ne veux pas seulement montrer que je sais écrire des scripts. Je veux montrer que je comprends la production : règles lisibles, séparation des responsabilités, audit, sécurité, tests, stratégie de rollback et documentation. Ce projet est construit comme une livraison client ServiceNow.”
