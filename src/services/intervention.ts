// src/services/intervention.ts

import { Client, Intervention, Piece, SousStatut, Statut } from '../types';
import * as impl from './_interventions.mock';

// ---------------------------------------------------------------------------
// Types du contrat
// ---------------------------------------------------------------------------

export type DonneesStatut = {
  sousStatut?: SousStatut; // obligatoire pour INTERROMPUE (RG32)
  motifAbsence?: string;   // obligatoire pour CLIENT_ABSENT (RG11)
};

export type ResultatAction =
  | { ok: true; intervention: Intervention }
  | { ok: false; erreur: string }; // message en français, lisible par un technicien

// ---------------------------------------------------------------------------
// Lecture
// ---------------------------------------------------------------------------

/**
 * Interventions du jour pour un technicien donné.
 * Triées par heure prévue (RG04). Les chantiers multi-jours en cours
 * sont inclus même si leur dateHeurePrevue est passée (RG13).
 * Si l'API est injoignable, renvoie ce qui est en cache local (tâche 6).
 */
export async function getInterventionsDuJour(
  technicienId: string
): Promise<Intervention[]> {
  return impl.getInterventionsDuJour(technicienId);
}

/**
 * Une intervention par son id, ou null si introuvable.
 * Lecture locale d'abord, rafraîchissement réseau ensuite (tâche 6).
 */
export async function getIntervention(id: string): Promise<Intervention | null> {
  return impl.getIntervention(id);
}

/**
 * Un client par son id (pour afficher son nom et son téléphone dans la fiche).
 */
export async function getClient(id: string): Promise<Client | null> {
  return impl.getClient(id);
}

/**
 * Catalogue des pièces disponibles (écran "pièces utilisées").
 */
export async function getPieces(): Promise<Piece[]> {
  return impl.getPieces();
}

// ---------------------------------------------------------------------------
// Actions — toutes renvoient ResultatAction
// ---------------------------------------------------------------------------

/**
 * Change le statut d'une intervention.
 * Les règles RG06 à RG13, RG20, RG32 sont vérifiées AVANT d'appliquer.
 * Exemple d'erreur renvoyée : "Le client ne peut être déclaré absent que
 * 15 minutes après l'heure prévue." Samy affiche cette chaîne telle quelle.
 */
export async function changerStatut(
  id: string,
  nouveau: Statut,
  donnees?: DonneesStatut
): Promise<ResultatAction> {
  return impl.changerStatut(id, nouveau, donnees);
}

/**
 * Enregistre (ou remplace) le compte rendu.
 * Autorisé uniquement au technicien affecté et si l'intervention est
 * SUR_PLACE ou CHANTIER_EN_COURS (RG14).
 */
export async function enregistrerCompteRendu(
  id: string,
  contenu: string
): Promise<ResultatAction> {
  return impl.enregistrerCompteRendu(id, contenu);
}

/**
 * Ajoute une pièce utilisée. La quantité doit être > 0 (RG15).
 * Refusé si l'intervention est TERMINEE ou CLIENT_ABSENT (RG10/RG12).
 */
export async function ajouterPiece(
  id: string,
  pieceId: string,
  quantite: number
): Promise<ResultatAction> {
  return impl.ajouterPiece(id, pieceId, quantite);
}

/**
 * Retire une pièce avant clôture (RG16).
 */
export async function retirerPiece(
  id: string,
  pieceId: string
): Promise<ResultatAction> {
  return impl.retirerPiece(id, pieceId);
}

/**
 * Ajoute une photo. Maximum 50 par intervention (RG17).
 * Refusé si l'intervention est TERMINEE ou CLIENT_ABSENT.
 */
export async function ajouterPhoto(
  id: string,
  uri: string,
  type: 'AVANT' | 'APRES'
): Promise<ResultatAction> {
  return impl.ajouterPhoto(id, uri, type);
}

/**
 * Enregistre la signature du client. Si une signature est fournie,
 * elle ne doit pas être vide (RG18). Facultative en V1 (US10 en Could).
 */
export async function enregistrerSignature(
  id: string,
  imageBase64: string,
  nom?: string
): Promise<ResultatAction> {
  return impl.enregistrerSignature(id, imageBase64, nom);
}

/**
 * Clôture l'intervention. Vérifie RG20 :
 * - compte rendu obligatoire (non vide),
 * - signature non exigée en V1.
 * Renvoie une erreur explicite si un élément manque.
 */
export async function cloturer(id: string): Promise<ResultatAction> {
  return impl.cloturer(id);
}