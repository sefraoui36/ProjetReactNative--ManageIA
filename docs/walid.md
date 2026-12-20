# Managia · Agent et équipe

Ces fichiers s’intègrent dans l’application commune. La branche de Walid ne contient pas le point d’entrée Expo ni celui du serveur.

## Branchement

1. Appliquer `backend/sql/walid.sql` et `backend/sql/team.sql` dans PostgreSQL. Utiliser une base isolée par entreprise. Le module réserve les trois écrans au manager.
2. Monter le routeur Express après le décodage JSON et l’authentification. Le middleware doit renseigner `req.user.id` et `req.user.role`. Exemple pour le webhook privé de l’agent commun avec Node 20 ou plus récent.

```js
const walid = require('./walid');
app.use('/api/walid', authenticate, walid(pool, async payload => {
  const response = await fetch(process.env.MANAGIA_AGENT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + process.env.MANAGIA_AGENT_TOKEN
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(13000)
  });
  if (!response.ok) throw Error('Agent indisponible');
  return response.json();
}));
```

3. Enregistrer les exports `AgentScreen`, `TeamScreen`, `ImpactScreen` de `mobile/src/features/walid/Walid.tsx` dans la navigation commune avec la prop `api`, par exemple `<AgentScreen api={apiClient} />`. Le client Axios partagé de main cible déjà /api. Le fil reste en mémoire pendant la session de l’écran. L’agent commun reçoit question et userId.
4. Importer les trois JSON de `n8n/walid`. Associer les identifiants PostgreSQL aux deux nœuds SQL et choisir un modèle disponible avec les identifiants OpenAI sur le nœud de chat. Ne transmettre que des données autorisées. Les workflows sont livrés inactifs.

## Contrats n8n

- Appeler **explication** depuis le flux commun après le moteur, une analyse par item. Exemple `{"question":"Pourquoi commander ?","analysis":{"action":"Réapprovisionner","risk":"Rupture","confidence":"elevee"}}`. La chaîne conserve les données et ajoute text et confidence. Renvoyer ces deux champs au chat. Les valeurs faible, moyenne et elevee proviennent du moteur. La vérification de forme rejette les chiffres arabes et les réponses hors format. Elle ne garantit pas la fidélité sémantique.
- Appeler **journal** après application effective. Exemple fictif ci-dessous. Utiliser un identifiant stable et une échéance fixée par le métier. Une répétition conserve le premier enregistrement.

```json
{"id":"demo-1","status":"applied","action":"Réduire les ruptures","metric":"Jours de rupture sur une semaine","unit":"jours","baseline":4,"target":1,"confidence":"moyenne","applied_at":"2026-12-01T10:00:00Z","due_at":"2026-12-08T10:00:00Z"}
```

- Publier **impact** pour vérifier les échéances chaque heure. Le producteur de données doit fournir des mesures comparables et les totaux mensuels en MAD. Exemples de données de test après insertion de demo-1.

```sql
INSERT INTO walid.observations VALUES ('demo-1','2026-12-08T11:00:00Z',1);
INSERT INTO walid.team VALUES ('demo-commercial','Exemple','2026-12-01',42000,50000);
SELECT * FROM walid.review_due();
```

Le suivi fige la première mesure disponible à partir de l’échéance. Sans mesure, la décision reste en attente. L’écart décrit une évolution observée, sans établir de causalité. Un objectif commercial absent est représenté par NULL.

## Vérification locale

Dans backend, avec les dépendances du serveur installées, exécuter `npm install --no-save --package-lock=false @electric-sql/pglite` puis `node --test test/walid.test.cjs`. Les tests utilisent PostgreSQL embarqué en mémoire, un agent simulé et un serveur HTTP temporaire.
