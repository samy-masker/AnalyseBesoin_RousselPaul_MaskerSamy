// src/services/regles.test.ts
// Tests unitaires de verifierTransition.
// Source des règles : docs/05-regles-de-gestion.md.
// Chaque test référence la règle qu'il couvre (RGxx) dans son nom.

import type { Intervention, Statut } from '../types';
import { minutesDepuisHeurePrevue, verifierTransition } from './regles';

function intervention(
  statut: Statut,
  modifications: Partial<Intervention> = {}
): Intervention {
  return {
    id: 'i-test',
    technicienIds: ['t1'],
    clientId: 'c1',
    adresse: {
      rue: '12 rue des Lilas',
      codePostal: '93100',
      ville: 'Montreuil',
    },
    motif: 'Test',
    dateHeurePrevue: '2026-12-15T10:00:00',
    dureePrevue: 60,
    statut,
    piecesUtilisees: [],
    photos: [],
    ...modifications,
  };
}

// Dates fixes pour rendre les tests déterministes
const MAINTENANT = new Date('2026-12-15T10:00:00');
const PLUS_TARD = new Date('2026-12-15T14:00:00');

// RG06 — PLANIFIEE -> EN_ROUTE
describe('RG06 — passage En route', () => {
  it('autorise PLANIFIEE -> EN_ROUTE', () => {
    const r = verifierTransition(
      intervention('PLANIFIEE'),
      'EN_ROUTE',
      undefined,
      MAINTENANT,
      []
    );
    expect(r).toEqual({ ok: true });
  });

  it('refuse EN_ROUTE -> EN_ROUTE (déjà en route)', () => {
    const r = verifierTransition(
      intervention('EN_ROUTE'),
      'EN_ROUTE',
      undefined,
      MAINTENANT,
      []
    );
    expect(r).toMatchObject({ ok: false });
  });

  it('refuse SUR_PLACE -> EN_ROUTE (retour interdit)', () => {
    const r = verifierTransition(
      intervention('SUR_PLACE'),
      'EN_ROUTE',
      undefined,
      MAINTENANT,
      []
    );
    expect(r).toMatchObject({ ok: false });
  });
});

// RG07 — PLANIFIEE/EN_ROUTE -> SUR_PLACE

describe('RG07 — passage Sur place', () => {
  it('autorise PLANIFIEE -> SUR_PLACE (arrivée directe)', () => {
    const r = verifierTransition(
      intervention('PLANIFIEE'),
      'SUR_PLACE',
      undefined,
      MAINTENANT,
      []
    );
    expect(r).toEqual({ ok: true });
  });

  it('autorise EN_ROUTE -> SUR_PLACE', () => {
    const r = verifierTransition(
      intervention('EN_ROUTE'),
      'SUR_PLACE',
      undefined,
      MAINTENANT,
      []
    );
    expect(r).toEqual({ ok: true });
  });

  it('refuse CLIENT_ABSENT -> SUR_PLACE (état verrouillé)', () => {
    const r = verifierTransition(
      intervention('CLIENT_ABSENT'),
      'SUR_PLACE',
      undefined,
      MAINTENANT,
      []
    );
    expect(r).toMatchObject({ ok: false });
  });
});

// RG08 — une seule SUR_PLACE à la fois

describe('RG08 — une seule intervention Sur place', () => {
  it('refuse si une autre intervention est déjà SUR_PLACE pour le technicien', () => {
    const autre = intervention('SUR_PLACE', {
      id: 'i-autre',
      motif: 'Entretien chaufferie',
    });
    const r = verifierTransition(
      intervention('EN_ROUTE'),
      'SUR_PLACE',
      undefined,
      MAINTENANT,
      [autre]
    );
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.erreur).toMatch(/déjà « Sur place »/);
      expect(r.erreur).toContain('Entretien chaufferie');
    }
  });

  it('autorise si l\'autre intervention est CHANTIER_EN_COURS (RG08 le précise)', () => {
    const autre = intervention('CHANTIER_EN_COURS', {
      id: 'i-autre',
      dateDebut: '2026-12-14T08:00:00',
      dateFin: '2026-12-16T17:00:00',
    });
    const r = verifierTransition(
      intervention('EN_ROUTE'),
      'SUR_PLACE',
      undefined,
      MAINTENANT,
      [autre]
    );
    expect(r).toEqual({ ok: true });
  });

  it('autorise si l\'autre intervention est PLANIFIEE ou TERMINEE', () => {
    const autres = [
      intervention('PLANIFIEE', { id: 'i-p' }),
      intervention('TERMINEE', { id: 'i-t' }),
    ];
    const r = verifierTransition(
      intervention('EN_ROUTE'),
      'SUR_PLACE',
      undefined,
      MAINTENANT,
      autres
    );
    expect(r).toEqual({ ok: true });
  });

  it('ne bloque pas la transition vers un autre statut que SUR_PLACE', () => {
    // Autre SUR_PLACE présent, mais on demande EN_ROUTE : RG08 ne s'applique pas
    const autre = intervention('SUR_PLACE', { id: 'i-autre' });
    const r = verifierTransition(
      intervention('PLANIFIEE'),
      'EN_ROUTE',
      undefined,
      MAINTENANT,
      [autre]
    );
    expect(r).toEqual({ ok: true });
  });
});

// RG10 / RG12 — états verrouillés

describe('RG10 / RG12 — états verrouillés', () => {
  it('RG10 : TERMINEE refuse toute transition', () => {
    const etatsCibles: Statut[] = [
      'EN_ROUTE',
      'SUR_PLACE',
      'TERMINEE',
      'CLIENT_ABSENT',
      'INTERROMPUE',
      'CHANTIER_EN_COURS',
    ];
    for (const cible of etatsCibles) {
      const r = verifierTransition(
        intervention('TERMINEE'),
        cible,
        undefined,
        MAINTENANT,
        []
      );
      expect(r.ok).toBe(false);
    }
  });

  it('RG12 : CLIENT_ABSENT refuse toute transition', () => {
    const r = verifierTransition(
      intervention('CLIENT_ABSENT'),
      'SUR_PLACE',
      undefined,
      MAINTENANT,
      []
    );
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.erreur).toMatch(/clôturée/i);
    }
  });

  it('renvoie un message lisible pour un technicien (pas de jargon)', () => {
    const r = verifierTransition(
      intervention('TERMINEE'),
      'EN_ROUTE',
      undefined,
      MAINTENANT,
      []
    );
    expect(r.ok).toBe(false);
    if (!r.ok) {
      // pas de code d'erreur, pas de "transition invalide"
      expect(r.erreur).not.toMatch(/transition/i);
      expect(r.erreur.length).toBeGreaterThan(10);
    }
  });
});

// RG11 — client absent (15 minutes + motif)

describe('RG11 — déclaration client absent', () => {
  const surPlace = intervention('SUR_PLACE', {
    dateHeurePrevue: '2026-12-15T10:00:00',
  });

  it('refuse avant 15 minutes (14:59)', () => {
    const r = verifierTransition(
      surPlace,
      'CLIENT_ABSENT',
      { motifAbsence: 'Client injoignable' },
      new Date('2026-12-15T10:14:59'),
      []
    );
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.erreur).toMatch(/15 minutes/);
    }
  });

  it('autorise exactement à 15 minutes (limite incluse)', () => {
    const r = verifierTransition(
      surPlace,
      'CLIENT_ABSENT',
      { motifAbsence: 'Client injoignable' },
      new Date('2026-12-15T10:15:00'),
      []
    );
    expect(r).toEqual({ ok: true });
  });

  it('autorise après 15 minutes (cas courant)', () => {
    const r = verifierTransition(
      surPlace,
      'CLIENT_ABSENT',
      { motifAbsence: 'Client injoignable' },
      new Date('2026-12-15T10:30:00'),
      []
    );
    expect(r).toEqual({ ok: true });
  });

  it('refuse si le motif est absent', () => {
    const r = verifierTransition(
      surPlace,
      'CLIENT_ABSENT',
      undefined,
      new Date('2026-12-15T10:20:00'),
      []
    );
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.erreur).toMatch(/motif/i);
    }
  });

  it('refuse si le motif est vide ou blanc', () => {
    for (const motif of ['', '   ', '\t\n']) {
      const r = verifierTransition(
        surPlace,
        'CLIENT_ABSENT',
        { motifAbsence: motif },
        new Date('2026-12-15T10:20:00'),
        []
      );
      expect(r.ok).toBe(false);
    }
  });

  it('refuse CLIENT_ABSENT depuis PLANIFIEE (il faut être sur place)', () => {
    const r = verifierTransition(
      intervention('PLANIFIEE', { dateHeurePrevue: '2026-12-15T08:00:00' }),
      'CLIENT_ABSENT',
      { motifAbsence: 'Client injoignable' },
      new Date('2026-12-15T10:30:00'),
      []
    );
    expect(r.ok).toBe(false);
  });
});

// RG13 — chantier multi-jours

describe('RG13 — chantier multi-jours', () => {
  const multiJour = {
    dateDebut: '2026-12-14T08:00:00',
    dateFin: '2026-12-16T17:00:00',
  };

  it('autorise PLANIFIEE -> CHANTIER_EN_COURS si les dates sont présentes', () => {
    const r = verifierTransition(
      intervention('PLANIFIEE', multiJour),
      'CHANTIER_EN_COURS',
      undefined,
      MAINTENANT,
      []
    );
    expect(r).toEqual({ ok: true });
  });

  it('autorise EN_ROUTE -> CHANTIER_EN_COURS', () => {
    const r = verifierTransition(
      intervention('EN_ROUTE', multiJour),
      'CHANTIER_EN_COURS',
      undefined,
      MAINTENANT,
      []
    );
    expect(r).toEqual({ ok: true });
  });

  it('refuse CHANTIER_EN_COURS sans dateDebut/dateFin', () => {
    const r = verifierTransition(
      intervention('PLANIFIEE'),
      'CHANTIER_EN_COURS',
      undefined,
      MAINTENANT,
      []
    );
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.erreur).toMatch(/plusieurs jours/i);
    }
  });

  it('refuse CHANTIER_EN_COURS si seule dateDebut est présente', () => {
    const r = verifierTransition(
      intervention('PLANIFIEE', { dateDebut: '2026-12-14T08:00:00' }),
      'CHANTIER_EN_COURS',
      undefined,
      MAINTENANT,
      []
    );
    expect(r.ok).toBe(false);
  });
});

// RG20 — clôture avec compte rendu

describe('RG20 — clôture', () => {
  it('refuse SUR_PLACE -> TERMINEE sans compte rendu', () => {
    const r = verifierTransition(
      intervention('SUR_PLACE'),
      'TERMINEE',
      undefined,
      MAINTENANT,
      []
    );
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.erreur).toMatch(/compte rendu/i);
    }
  });

  it('refuse SUR_PLACE -> TERMINEE si le compte rendu est vide', () => {
    const r = verifierTransition(
      intervention('SUR_PLACE', {
        compteRendu: { contenu: '   ', dateModification: '2026-12-15T10:30:00' },
      }),
      'TERMINEE',
      undefined,
      MAINTENANT,
      []
    );
    expect(r.ok).toBe(false);
  });

  it('autorise SUR_PLACE -> TERMINEE avec compte rendu non vide', () => {
    const r = verifierTransition(
      intervention('SUR_PLACE', {
        compteRendu: {
          contenu: 'Entretien réalisé, tout est OK.',
          dateModification: '2026-12-15T10:30:00',
        },
      }),
      'TERMINEE',
      undefined,
      MAINTENANT,
      []
    );
    expect(r).toEqual({ ok: true });
  });

  it('autorise CHANTIER_EN_COURS -> TERMINEE avec compte rendu', () => {
    const r = verifierTransition(
      intervention('CHANTIER_EN_COURS', {
        dateDebut: '2026-12-14T08:00:00',
        dateFin: '2026-12-16T17:00:00',
        compteRendu: {
          contenu: 'Chantier terminé.',
          dateModification: '2026-12-15T16:00:00',
        },
      }),
      'TERMINEE',
      undefined,
      MAINTENANT,
      []
    );
    expect(r).toEqual({ ok: true });
  });

  it('refuse PLANIFIEE -> TERMINEE (il faut être sur place)', () => {
    const r = verifierTransition(
      intervention('PLANIFIEE', {
        compteRendu: { contenu: 'OK', dateModification: '2026-12-15T10:30:00' },
      }),
      'TERMINEE',
      undefined,
      MAINTENANT,
      []
    );
    expect(r.ok).toBe(false);
  });

  it('la signature n\'est PAS exigée en V1 (US10 en Could, RG18)', () => {
    // Compte rendu OK + signature absente => clôture acceptée
    const r = verifierTransition(
      intervention('SUR_PLACE', {
        compteRendu: { contenu: 'OK', dateModification: '2026-12-15T10:30:00' },
        signature: null,
      }),
      'TERMINEE',
      undefined,
      MAINTENANT,
      []
    );
    expect(r).toEqual({ ok: true });
  });
});

// RG32 — interruption avec sous-statut

describe('RG32 — interruption', () => {
  it('refuse sans sous-statut', () => {
    const r = verifierTransition(
      intervention('SUR_PLACE'),
      'INTERROMPUE',
      undefined,
      MAINTENANT,
      []
    );
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.erreur).toMatch(/interruption|motif/i);
    }
  });

  it('autorise SUR_PLACE -> INTERROMPUE avec sous-statut PIECE_MANQUANTE', () => {
    const r = verifierTransition(
      intervention('SUR_PLACE'),
      'INTERROMPUE',
      { sousStatut: 'PIECE_MANQUANTE' },
      MAINTENANT,
      []
    );
    expect(r).toEqual({ ok: true });
  });

  it('autorise CHANTIER_EN_COURS -> INTERROMPUE', () => {
    const r = verifierTransition(
      intervention('CHANTIER_EN_COURS', {
        dateDebut: '2026-12-14T08:00:00',
        dateFin: '2026-12-16T17:00:00',
      }),
      'INTERROMPUE',
      { sousStatut: 'PROBLEME_TECHNIQUE' },
      MAINTENANT,
      []
    );
    expect(r).toEqual({ ok: true });
  });

  it('refuse PLANIFIEE -> INTERROMPUE (il faut être sur place)', () => {
    const r = verifierTransition(
      intervention('PLANIFIEE'),
      'INTERROMPUE',
      { sousStatut: 'TEMPS_INSUFFISANT' },
      MAINTENANT,
      []
    );
    expect(r.ok).toBe(false);
  });
});

// Transitions interdites (filet de sécurité)

describe('Transitions interdites', () => {
  // Matrice des transitions qui ne doivent JAMAIS être autorisées.
  // Si une nouvelle règle ouvre une transition, il faut alors l'ajouter explicitement dans les describe ci-dessus.
  const interdites: Array<[Statut, Statut]> = [
    ['PLANIFIEE', 'TERMINEE'],
    ['PLANIFIEE', 'CLIENT_ABSENT'],
    ['PLANIFIEE', 'INTERROMPUE'],
    ['EN_ROUTE', 'TERMINEE'],
    ['EN_ROUTE', 'CLIENT_ABSENT'],
    ['EN_ROUTE', 'INTERROMPUE'],
    ['SUR_PLACE', 'PLANIFIEE'],
    ['SUR_PLACE', 'EN_ROUTE'],
    ['SUR_PLACE', 'CHANTIER_EN_COURS'],
    ['TERMINEE', 'PLANIFIEE'],
    ['TERMINEE', 'EN_ROUTE'],
    ['CLIENT_ABSENT', 'PLANIFIEE'],
    ['CLIENT_ABSENT', 'EN_ROUTE'],
    ['CHANTIER_EN_COURS', 'PLANIFIEE'],
    ['CHANTIER_EN_COURS', 'EN_ROUTE'],
    ['CHANTIER_EN_COURS', 'CLIENT_ABSENT'],
  ];

  it.each(interdites)(
    'refuse %s -> %s (non prévue par les RG)',
    (depuis, vers) => {
      const i = intervention(depuis, {
        // Données suffisantes pour ne pas que le refus vienne d'ailleurs
        dateDebut: '2026-12-14T08:00:00',
        dateFin: '2026-12-16T17:00:00',
        compteRendu: { contenu: 'OK', dateModification: '2026-12-15T10:30:00' },
      });
      const r = verifierTransition(
        i,
        vers,
        { motifAbsence: 'Test', sousStatut: 'PROBLEME_TECHNIQUE' },
        PLUS_TARD,
        []
      );
      expect(r.ok).toBe(false);
    }
  );
});

// RG33 — calcul du nombre de minutes depuis l'heure prévue

describe('minutesDepuisHeurePrevue', () => {
  it('calcule correctement 15 minutes après l\'heure prévue', () => {
    const i = intervention('SUR_PLACE', {
      dateHeurePrevue: '2026-12-15T10:00:00',
    });
    expect(minutesDepuisHeurePrevue(i, new Date('2026-12-15T10:15:00'))).toBe(15);
  });

  it('renvoie un négatif si on est avant l\'heure prévue', () => {
    const i = intervention('SUR_PLACE', {
      dateHeurePrevue: '2026-12-15T10:00:00',
    });
    expect(minutesDepuisHeurePrevue(i, new Date('2026-12-15T09:50:00'))).toBe(-10);
  });
});