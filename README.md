# ServiceNow Build & Run – Incident Automation Suite

Projet portfolio conçu pour démontrer une expérience **Consultant Développeur ServiceNow** sur une application existante : maintenance RUN, automatisation BUILD, qualité, escalade, intégration et tests.

> Contexte cible : mission ARRA-ENGINEERING — Build & Run sur une application ServiceNow existante.

## Objectif métier

Ce projet simule une amélioration d'une application ITSM existante autour de la table `incident` :

- priorisation automatique des incidents selon impact, urgence et mots-clés critiques ;
- routage vers le bon groupe de support ;
- contrôle de qualité avant clôture ;
- journalisation RUN des décisions automatiques ;
- file d'attente d'intégration sortante ;
- API REST de diagnostic ;
- tests automatisés et stratégie de déploiement.

## Pourquoi ce projet impressionne

Il ne montre pas seulement du code. Il montre une logique de consultant ServiceNow capable de :

1. comprendre une application déjà en production ;
2. ajouter des règles sans casser l'existant ;
3. sécuriser les changements avec ATF et logs ;
4. gérer les incidents RUN avec audit, escalade et reporting ;
5. préparer une livraison propre pour une équipe projet.

## Architecture

```mermaid
flowchart LR
    User[Utilisateur / Agent Service Desk] --> INC[Table incident]
    INC --> BR1[Before Business Rule\nTriage + validation]
    INC --> BR2[After Business Rule\nOutbox integration]
    BR1 --> SI[Script Include\nARRAIncidentOpsUtils]
    BR2 --> SI
    SJ[Scheduled Job\nStuck Incident Escalation] --> SI
    API[Scripted REST API] --> SI
    SI --> AUDIT[x_arra_incident_run_audit]
    SI --> OUTBOX[x_arra_integration_outbox]
    ATF[ATF Test Suite] --> INC
```

## Contenu du repo

```text
servicenow/
  script-includes/        Server-side reusable logic
  business-rules/         Before/After rules for incident
  scheduled-jobs/         RUN escalation automation
  scripted-rest-api/      Diagnostic endpoint examples
  atf/                    Automated Test Framework scenarios
  flow-designer/          Flow/Subflow documentation
  data-model/             Custom tables and fields
  acl/                    Security model proposal
src/                      Local mock engine mirroring ServiceNow logic
test/                     Node.js tests for triage logic
docs/                     Build & Run implementation guide
postman/                  REST API collection mock
.github/workflows/        CI pipeline for GitHub
```

## Démo locale rapide

Ce repo contient un moteur local qui réplique la logique métier ServiceNow pour prouver le raisonnement et permettre des tests GitHub.

```bash
npm install
npm test
```

Aucune dépendance externe n'est requise.

## Implémentation dans ServiceNow

1. Créer une application scoped : `ARRA Incident Operations`.
2. Créer les tables décrites dans `servicenow/data-model/custom-tables.md`.
3. Créer le Script Include `ARRAIncidentOpsUtils` et copier le script depuis `servicenow/script-includes/ARRAIncidentOpsUtils.js`.
4. Créer les Business Rules depuis `servicenow/business-rules/`.
5. Créer le Scheduled Script Execution depuis `servicenow/scheduled-jobs/`.
6. Créer l'API Scripted REST depuis `servicenow/scripted-rest-api/`.
7. Rejouer les scénarios ATF décrits dans `servicenow/atf/ATF_Test_Suite.md`.
8. Déployer via Update Set ou pipeline interne selon les standards client.

## Scénario de démonstration pour entretien

> “J'ai préparé un mini-projet Build & Run ServiceNow autour d'une application Incident existante. L'objectif est de montrer comment j'aborde une mission réelle : analyse de l'existant, règles de triage, contrôle de clôture, escalade RUN, journalisation, API de diagnostic et tests ATF. Le repo est structuré comme une livraison projet : code, data model, guide d'implémentation, tests et CI.”

## Points ServiceNow couverts

- Business Rules server-side ;
- Script Includes réutilisables ;
- GlideRecord / GlideDateTime / gs logging ;
- Scripted REST APIs ;
- Scheduled Jobs ;
- ATF test strategy ;
- ACL proposal ;
- Build & Run documentation ;
- Clean code and separation of concerns.

## Notes

Le code est fourni comme projet portfolio et doit être adapté à l'instance cible, aux noms exacts des groupes, aux plugins actifs et aux standards de sécurité du client.
