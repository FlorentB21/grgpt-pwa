# GRGPT v3.4 — PWA

Assistant de bilan gériatrique EHPAD, installable comme application native sur iPhone et Android.

---

## Déploiement sur Vercel (10 minutes)

### Étape 1 — Créer un compte GitHub
1. Aller sur https://github.com
2. Créer un compte gratuit
3. Créer un nouveau dépôt : cliquer **New** → nommer `grgpt-pwa` → **Create repository**

### Étape 2 — Uploader les fichiers
Dans votre dépôt GitHub, cliquer **uploading an existing file** et déposer tous les fichiers du projet en respectant la structure :
```
grgpt-pwa/
├── api/chat.js
├── public/manifest.json
├── public/sw.js
├── src/App.jsx
├── src/main.jsx
├── index.html
├── vite.config.js
└── package.json
```

### Étape 3 — Créer un compte Vercel
1. Aller sur https://vercel.com
2. Se connecter avec GitHub
3. Cliquer **Add New Project** → sélectionner `grgpt-pwa`
4. Framework : **Vite** (détecté automatiquement)
5. Cliquer **Deploy**

### Étape 4 — Ajouter la clé API Anthropic
1. Dans Vercel → votre projet → **Settings** → **Environment Variables**
2. Ajouter :
   - Name : `ANTHROPIC_API_KEY`
   - Value : votre clé API (https://console.anthropic.com)
3. Cliquer **Save** → **Redeploy**

### Étape 5 — Obtenir votre clé API Anthropic
1. Aller sur https://console.anthropic.com
2. Créer un compte → **API Keys** → **Create Key**
3. Copier la clé (commence par `sk-ant-...`)
4. Facturation à la consommation (~0,003€ par bilan généré)

---

## Installation sur téléphone

### iPhone (iOS)
1. Ouvrir Safari → aller sur votre URL Vercel (ex: `grgpt-pwa.vercel.app`)
2. Appuyer sur l'icône **Partager** (carré avec flèche)
3. Sélectionner **Sur l'écran d'accueil**
4. Confirmer → l'icône GRGPT apparaît sur votre écran d'accueil

### Android
1. Ouvrir Chrome → aller sur votre URL Vercel
2. Chrome affiche automatiquement une bannière **"Installer l'application"**
3. Ou : menu ⋮ → **Ajouter à l'écran d'accueil**

---

## Utilisation

1. **📸 Photos** — Photographier l'écran du logiciel EHPAD (plusieurs photos OK)
2. **✏️ PRI** — Vérifier et compléter les données extraites
3. **📊 Bilan** — Compte-rendu structuré D1–D8 + bouton Copier pour le logiciel

---

## Coût estimé
- Hébergement Vercel : **gratuit** (plan hobby)
- API Anthropic : ~**0,003€ par bilan** (Claude Sonnet)
- Pour 10 bilans/jour → ~0,03€/jour → ~1€/mois
