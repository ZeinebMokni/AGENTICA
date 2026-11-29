# Cas d'usage 2 : ce qui est fait et ce qui ne l'est pas

Plateforme de suivi des marchés publics de l'AFI (démonstration, données inventées).
Référence : « CC_AFI_assistant AI vérifiée » (13/11/2026, version de travail) et « Cahier des besoins fonctionnels ».

## Pas d'intelligence artificielle
Aucun LLM, aucun RAG, aucune reconnaissance ni synthèse vocale sur cette plateforme.
Ce n'est **pas encore un agent IA** : ce sont des formulaires, des règles et des calculs vérifiables.

## Fait ou partiel
| Besoin | État |
|---|---|
| BF03 Distinguer légal / contractuel / interne | Partiel (alertes) |
| BF04 Seuils de la procédure simplifiée (art. 50) | Fait |
| BF05 Commission compétente | Partiel : procédure simplifiée seulement |
| BF08 Suivi publicité à attribution | Partiel : dates et statuts |
| BF10 Transmissions et avis | Partiel : dossier complet et avis (art. 72) |
| BF12 Exécution et paiements | Partiel : fiche, avancement, décomptes |
| BF14 Pénalités | Partiel : formule affichée, sans CCAG ni exonérations |
| BF15 Règlement définitif (art. 104) | Partiel : délais de 90 et 20 jours, sans suivi des réceptions provisoires |
| BF16 Tableau de bord | Partiel |
| BF18 Aucune décision automatique | Respecté |

## Non fait
BF01, BF02, BF06, BF07, BF09, BF11, BF13, BF17 ; veille ONMP/HAICOP ; questions ONMP ; import Excel/PDF et OCR ;
TUNEPS ; garanties ; ordres de service ; avenants ; suspensions et prorogations ; escalade des alertes ;
droits par direction, marché et confidentialité ; signalement d'erreur ; HTTPS, chiffrement, sauvegardes planifiées.

## À confirmer par l'AFI
- Les articles et délais viennent du cahier des charges : **à vérifier au JORT**.
- Note de la Direction Générale pour les 15 jours ouvrables (règle désactivée tant qu'elle n'est pas enregistrée).
- Point de départ des J60, J90, J120 et calendrier des jours fériés (aucun n'est prérempli).
- Délai de mandatement de 45 jours (cas particulier) non géré ; les autres délais sont comptés en jours calendaires.
