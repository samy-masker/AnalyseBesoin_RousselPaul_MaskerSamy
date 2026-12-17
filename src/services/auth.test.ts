import {
  getTechnicienCourant,
  seConnecter,
  seDeconnecter,
} from './auth';

const mockSecureStore = {
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
};

const mockApiAuth = {
  parIdentifiant: jest.fn(),
  parToken: jest.fn(),
};

jest.mock('expo-secure-store', () => ({
  setItemAsync: (...args: unknown[]) => mockSecureStore.setItemAsync(...args),
  getItemAsync: (...args: unknown[]) => mockSecureStore.getItemAsync(...args),
  deleteItemAsync: (...args: unknown[]) => mockSecureStore.deleteItemAsync(...args),
}));

jest.mock('./api-auth', () => ({
  apiAuth: {
    parIdentifiant: (...args: unknown[]) => mockApiAuth.parIdentifiant(...args),
    parToken: (...args: unknown[]) => mockApiAuth.parToken(...args),
  },
}));

describe('session technicien', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('stocke le jeton à la connexion, restaure le technicien puis le supprime à la déconnexion', async () => {
    const technicienAPI = {
      id: 't1',
      nom: 'Rousseau',
      prenom: 'Alain',
      identifiant: 'alain',
      motDePasse: 'secret',
      token: 'tok-alain-001',
    };
    const technicien = {
      id: 't1',
      nom: 'Rousseau',
      prenom: 'Alain',
      identifiant: 'alain',
      token: 'tok-alain-001',
    };
    mockApiAuth.parIdentifiant.mockResolvedValue(technicienAPI);
    mockSecureStore.setItemAsync.mockResolvedValue(undefined);
    mockSecureStore.getItemAsync.mockResolvedValue('tok-alain-001');
    mockApiAuth.parToken.mockResolvedValue(technicienAPI);
    mockSecureStore.deleteItemAsync.mockResolvedValue(undefined);

    await expect(seConnecter(' alain ', 'secret')).resolves.toEqual({
      ok: true,
      technicien,
    });
    expect(mockApiAuth.parIdentifiant).toHaveBeenCalledWith('alain');
    expect(mockSecureStore.setItemAsync).toHaveBeenCalledWith(
      'thermia-token',
      'tok-alain-001'
    );
    await expect(getTechnicienCourant()).resolves.toEqual(technicien);
    expect(mockApiAuth.parToken).toHaveBeenCalledWith('tok-alain-001');

    await seDeconnecter();
    expect(mockSecureStore.deleteItemAsync).toHaveBeenCalledWith('thermia-token');
  });

  it('supprime un jeton qui ne correspond plus à un technicien', async () => {
    mockSecureStore.getItemAsync.mockResolvedValue('jeton-invalide');
    mockApiAuth.parToken.mockResolvedValue(null);
    mockSecureStore.deleteItemAsync.mockResolvedValue(undefined);

    await expect(getTechnicienCourant()).resolves.toBeNull();
    expect(mockSecureStore.deleteItemAsync).toHaveBeenCalledWith('thermia-token');
  });
});
