// src/services/regles.ts
// Règles métier.
// Source : docs/05-regles-de-gestion.md.

import { Intervention, Statut } from '../types';
import type { DonneesStatut } from './intervention';

export type VerifTransition =
  | { ok: true }
  | { ok: false; erreur: string };

export function estModifiable(i: Intervention): boolean {
  return i.statut !== 'TERMINEE' && i.statut !== 'CLIENT_ABSENT';
}

/**
 * Vérifie qu'une transition est autorisée.
 * RG06, RG07, RG08, RG10, RG11, RG12, RG13, RG20, RG32.
 *
 * @param i - l'intervention avant la transition
 * @param nouveau - statut visé
 * @param donnees - champs optionnels requis par certaines transitions
 * @param maintenant - injectable pour les tests
 * @param autresInterventionsDuTechnicien - pour RG08 (une seule SUR_PLACE)
 */
export function verifierTransition(
  i: Intervention,
  nouveau: Statut,
  donnees: DonneesStatut | undefined,
  maintenant: Date,
  autresInterventionsDuTechnicien: Intervention[]
): VerifTransition {
  // RG10 / RG12 : états verrouillés
  if (!estModifiable(i)) {
    return {
      ok: false,
      erreur: 'Cette intervention est clôturée et ne peut plus être modifiée.',
    };
  }

  const depuis = i.statut;
  const autorisee = (dep: Statut[], vers: Statut) =>
    dep.includes(depuis) && nouveau === vers;

  // RG06
  if (autorisee(['PLANIFIEE'], 'EN_ROUTE')) {
    return { ok: true };
  }

  // RG07
  if (autorisee(['PLANIFIEE', 'EN_ROUTE'], 'SUR_PLACE')) {
    // RG08 : une seule SUR_PLACE à la fois
    const autreSurPlace = autresInterventionsDuTechnicien.find(
      (x) => x.id !== i.id && x.statut === 'SUR_PLACE'
    );
    if (autreSurPlace) {
      return {
        ok: false,
        erreur: `Une autre intervention est déjà « Sur place » (${autreSurPlace.motif}). Terminez-la avant d'en démarrer une nouvelle.`,
      };
    }
    return { ok: true };
  }

  // RG13 : chantier multi-jours
  if (autorisee(['PLANIFIEE', 'EN_ROUTE'], 'CHANTIER_EN_COURS')) {
    if (!i.dateDebut || !i.dateFin) {
      return {
        ok: false,
        erreur: 'Cette intervention n\'est pas prévue sur plusieurs jours.',
      };
    }
    return { ok: true };
  }

  // RG20 : clôture
  if (autorisee(['SUR_PLACE', 'CHANTIER_EN_COURS'], 'TERMINEE')) {
    if (!i.compteRendu || !i.compteRendu.contenu.trim()) {
      return {
        ok: false,
        erreur: 'Le compte rendu est obligatoire pour clôturer.',
      };
    }
    return { ok: true };
  }
 
  // RG11 : client absent
  if (autorisee(['SUR_PLACE'], 'CLIENT_ABSENT')) {
    const limite = new Date(i.dateHeurePrevue).getTime() + 15 * 60 * 1000;
    if (maintenant.getTime() < limite) {
      return {
        ok: false,
        erreur:
          "Le client ne peut être déclaré absent que 15 minutes après l'heure prévue.",
      };
    }
    if (!donnees?.motifAbsence?.trim()) {
      return { ok: false, erreur: "Le motif d'absence est obligatoire." };
    }
    return { ok: true };
  }

  // RG32 : interruption
  if (autorisee(['SUR_PLACE', 'CHANTIER_EN_COURS'], 'INTERROMPUE')) {
    if (!donnees?.sousStatut) {
      return { ok: false, erreur: "Le motif d'interruption est obligatoire." };
    }
    return { ok: true };
  }

  return {
    ok: false,
    erreur: `Transition non autorisée depuis ${depuis} vers ${nouveau}.`,
  };
}

/**
 * RG11 : la limite des 15 minutes s'applique aussi au moment exact où
 * l'action est tentée, pas seulement à la vérification de transition.
 * Exposé pour tests.
 */
export function minutesDepuisHeurePrevue(i: Intervention, maintenant: Date): number {
  return (maintenant.getTime() - new Date(i.dateHeurePrevue).getTime()) / 60000;
}