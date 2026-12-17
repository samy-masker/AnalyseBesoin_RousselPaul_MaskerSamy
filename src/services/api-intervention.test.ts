import { ErreurReseau, http } from './helperReseau';
import { apiIntervention } from './api-intervention';

describe('apiIntervention.parId', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renvoie null uniquement pour une réponse 404', async () => {
    jest.spyOn(http, 'get').mockRejectedValue(new ErreurReseau('Introuvable', 404));

    await expect(apiIntervention.parId('id avec espace')).resolves.toBeNull();
    expect(http.get).toHaveBeenCalledWith(
      '/interventions/id%20avec%20espace'
    );
  });

  it('propage les erreurs réseau et les autres statuts HTTP', async () => {
    const erreur = new ErreurReseau('Serveur indisponible', 503);
    jest.spyOn(http, 'get').mockRejectedValue(erreur);

    await expect(apiIntervention.parId('i1')).rejects.toBe(erreur);
  });
});
