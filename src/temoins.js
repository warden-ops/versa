/* Consentement aux témoins (Loi 25). Aucune requête vers un tiers.

   Le choix est gardé dans localStorage, avec une version et un horodatage.
   Les catégories non essentielles restent désactivées tant qu’il n’y a pas d’accord.
   Si la version change, la bannière est reposée et rien n’est chargé d’avance.

   Script non essentiel : le laisser inerte. Il n’est activé qu’après un accord
   pour sa catégorie (ici, analytics : mesure d’audience ou pixel).

   <script type="text/plain" data-consent="analytics" src="/mesure.js"></script>
   <script type="text/plain" data-consent="analytics">
     window.demarrerMesure();
   </script>

   Depuis un module déjà chargé, attendre l’accord sans rien mesurer avant :

   window.versaTemoins.lorsque('analytics', () => { ... });

   Nouvelle finalité : l’ajouter à CATEGORIES et augmenter VERSION.
   Tant que la version n’a pas changé, Accepter n’active que les catégories listées.
   Un script dont data-consent n’est pas dans cette liste ne part jamais. */

export const VERSION = 1;
export const CLE = 'versa.temoins';
export const CATEGORIES = ['analytics'];

const TEXTES = {
  fr: {
    titre: 'Témoins',
    texte: 'Aucun témoin n’est déposé pour le moment. Les témoins non essentiels (mesure d’audience) restent désactivés sans votre accord. Ce choix est conservé dans ce navigateur et peut être modifié en tout temps.',
    refuser: 'Refuser',
    accepter: 'Accepter',
    politique: 'Politique de confidentialité',
    politiqueHref: '/politique-de-confidentialite/',
    pied: 'Gestion des témoins',
    etatAccepte: 'Choix enregistré : accepté.',
    etatRefuse: 'Choix enregistré : refusé.',
    annonceAccepte: 'Témoins non essentiels acceptés.',
    annonceRefuse: 'Témoins non essentiels refusés.',
  },
  en: {
    titre: 'Cookies',
    texte: 'No cookies are set right now. Non-essential cookies (audience measurement) stay off without your agreement. This choice is saved in this browser and can be changed at any time.',
    refuser: 'Decline',
    accepter: 'Accept',
    politique: 'Privacy policy',
    politiqueHref: '/en/privacy-policy/',
    pied: 'Cookie settings',
    etatAccepte: 'Saved choice: accepted.',
    etatRefuse: 'Saved choice: declined.',
    annonceAccepte: 'Non-essential cookies accepted.',
    annonceRefuse: 'Non-essential cookies declined.',
  },
};

function langue() {
  return (document.documentElement.lang || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr';
}

export function lire() {
  let data;
  try {
    data = JSON.parse(localStorage.getItem(CLE) || 'null');
  } catch {
    return null;
  }
  if (!data || typeof data !== 'object') return null;
  if (data.version !== VERSION) return null;
  if (data.choice !== 'accepted' && data.choice !== 'declined') return null;
  if (typeof data.timestamp !== 'string' || Number.isNaN(Date.parse(data.timestamp))) return null;
  if (!data.categories || typeof data.categories !== 'object') return null;
  const categories = {};
  for (const cat of CATEGORIES) {
    if (typeof data.categories[cat] !== 'boolean') return null;
    categories[cat] = data.categories[cat] === true;
  }
  const actif = CATEGORIES.some((cat) => categories[cat]);
  if (data.choice === 'accepted' && !CATEGORIES.every((cat) => categories[cat])) return null;
  if (data.choice === 'declined' && actif) return null;
  return {
    version: VERSION,
    choice: data.choice,
    categories,
    timestamp: data.timestamp,
  };
}

function ecrire(choice) {
  const categories = {};
  for (const cat of CATEGORIES) categories[cat] = choice === 'accepted';
  const record = {
    version: VERSION,
    choice,
    categories,
    timestamp: new Date().toISOString(),
  };
  try {
    localStorage.setItem(CLE, JSON.stringify(record));
  } catch {
    /* Mode privé : le choix vaut pour cette page, puis la question revient. */
  }
  return record;
}

export function activerScripts(categories) {
  if (!categories) return;
  document.querySelectorAll('script[type="text/plain"][data-consent]').forEach((source) => {
    const cat = source.getAttribute('data-consent');
    if (!cat || categories[cat] !== true) return;
    if (source.dataset.consentActif === '1') return;
    const script = document.createElement('script');
    const id = source.id;
    if (id) source.removeAttribute('id');
    for (const attr of [...source.attributes]) {
      if (attr.name === 'type' || attr.name === 'data-consent') continue;
      script.setAttribute(attr.name, attr.value);
    }
    if (id) script.id = id;
    const src = source.getAttribute('src');
    if (!src) script.text = source.text;
    source.dataset.consentActif = '1';
    source.after(script);
  });
}

function lorsque(categorie, fn) {
  let fait = false;
  const lancer = (categories) => {
    if (fait || categories?.[categorie] !== true) return;
    fait = true;
    fn();
  };
  lancer(lire()?.categories);
  document.addEventListener('versa-temoins', (event) => lancer(event.detail?.categories));
}

function mesurer(dialogue) {
  const h = Math.ceil(dialogue.getBoundingClientRect().height);
  if (h > 0) document.documentElement.style.setProperty('--temoins-h', `${h}px`);
}

function focusSansSaut(el) {
  if (!el || !el.isConnected) return;
  const y = window.scrollY;
  if (el.tabIndex < 0 && !el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
  if (window.scrollY !== y) window.scrollTo(0, y);
}

export function brancherTemoins() {
  if (document.getElementById('temoins')) return;
  const t = TEXTES[langue()];
  const dialogue = document.createElement('dialog');
  dialogue.id = 'temoins';
  dialogue.className = 'temoins';
  dialogue.tabIndex = -1;
  dialogue.setAttribute('aria-labelledby', 'temoins-titre');
  dialogue.setAttribute('aria-describedby', 'temoins-texte');

  const panel = document.createElement('div');
  panel.className = 'temoins__panel';

  const titre = document.createElement('h2');
  titre.id = 'temoins-titre';
  titre.className = 'temoins__titre';
  titre.textContent = t.titre;

  const texte = document.createElement('p');
  texte.id = 'temoins-texte';
  texte.className = 'temoins__texte';
  texte.textContent = t.texte;

  const etat = document.createElement('p');
  etat.id = 'temoins-etat';
  etat.className = 'temoins__etat';
  etat.hidden = true;

  const actions = document.createElement('div');
  actions.className = 'temoins__actions';

  const refuser = document.createElement('button');
  refuser.type = 'button';
  refuser.className = 'temoins__btn';
  refuser.dataset.choix = 'declined';
  refuser.textContent = t.refuser;

  const accepter = document.createElement('button');
  accepter.type = 'button';
  accepter.className = 'temoins__btn';
  accepter.dataset.choix = 'accepted';
  accepter.textContent = t.accepter;

  const politique = document.createElement('a');
  politique.className = 'temoins__politique';
  politique.href = t.politiqueHref;
  politique.textContent = t.politique;

  actions.append(refuser, accepter);
  panel.append(titre, texte, etat, actions, politique);
  dialogue.append(panel);

  const annonce = document.createElement('p');
  annonce.className = 'hp';
  annonce.setAttribute('aria-live', 'polite');

  let invocateur = null;

  function majEtat() {
    const record = lire();
    if (!record) {
      etat.hidden = true;
      etat.textContent = '';
      dialogue.setAttribute('aria-describedby', 'temoins-texte');
      return;
    }
    etat.hidden = false;
    etat.textContent = record.choice === 'accepted' ? t.etatAccepte : t.etatRefuse;
    dialogue.setAttribute('aria-describedby', 'temoins-texte temoins-etat');
  }

  function ouvrir(depuis) {
    invocateur = depuis && depuis.isConnected ? depuis : null;
    majEtat();
    const y = window.scrollY;
    if (!dialogue.open) {
      if (typeof dialogue.show === 'function') dialogue.show();
      else dialogue.setAttribute('open', '');
    }
    mesurer(dialogue);
    if (window.scrollY !== y) window.scrollTo(0, y);
    focusSansSaut(dialogue);
  }

  function choisir(choice) {
    const record = ecrire(choice);
    activerScripts(record.categories);
    document.dispatchEvent(new CustomEvent('versa-temoins', { detail: record }));
    annonce.textContent = choice === 'accepted' ? t.annonceAccepte : t.annonceRefuse;
    if (dialogue.open) dialogue.close();
    else if (invocateur) focusSansSaut(invocateur);
  }

  refuser.addEventListener('click', () => choisir('declined'));
  accepter.addEventListener('click', () => choisir('accepted'));
  dialogue.addEventListener('cancel', (event) => event.preventDefault());
  dialogue.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
  });
  dialogue.addEventListener('close', () => {
    const cible = invocateur && invocateur.isConnected ? invocateur : document.querySelector('main');
    invocateur = null;
    focusSansSaut(cible);
  });

  const pied = document.createElement('button');
  pied.type = 'button';
  pied.className = 'ftr__temoins';
  pied.textContent = t.pied;
  pied.addEventListener('click', () => ouvrir(pied));
  const base = document.querySelector('.ftr__base');
  if (base && !base.querySelector('.ftr__temoins')) {
    const p = base.querySelector('p');
    if (p) {
      const sep = document.createElement('span');
      sep.className = 'ftr__sep';
      sep.setAttribute('aria-hidden', 'true');
      sep.textContent = '|';
      p.append(sep, pied);
    } else {
      base.prepend(pied);
    }
  }

  document.body.append(dialogue, annonce);

  const api = {
    version: VERSION,
    cle: CLE,
    categories: [...CATEGORIES],
    lire,
    ouvrir: () => ouvrir(document.activeElement),
    activer: () => activerScripts(lire()?.categories),
    lorsque,
  };
  window.versaTemoins = api;

  if (typeof ResizeObserver === 'function') {
    const observateur = new ResizeObserver(() => mesurer(dialogue));
    observateur.observe(dialogue);
  }

  const record = lire();
  if (record) activerScripts(record.categories);
  else ouvrir(null);
}
