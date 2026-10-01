import { docSchema, blocsConnus, estBlocConnu, type Doc } from './schema';

const id = (n: number): string => `11111111-1111-4111-8111-11111111111${n}`;

describe('docSchema — Doc valide', () => {
  it('accepte un document complet couvrant tous les types de bloc connus', () => {
    const doc: Doc = {
      version: 1,
      blocs: [
        { id: id(0), type: 'titre', texte: 'La Constitution' },
        { id: id(1), type: 'texte', texte: "Qu'est-ce qu'une Constitution rigide ?", manuscrit: true, couleur: 'violet' },
        { id: id(2), type: 'liste', items: ['Premier point', 'Second point'], ordonnee: true },
        { id: id(3), type: 'formule', texte: 'e²ˣ' },
        {
          id: id(4),
          type: 'encadre',
          titre: 'Étapes clés',
          cadre: 'lilas',
          enfants: [
            { id: id(5), type: 'texte', texte: 'Un sous-point' },
            { id: id(6), type: 'definition', terme: 'Loi', definition: 'Règle de droit écrite.' },
          ],
        },
        {
          id: id(7),
          type: 'definition',
          terme: 'Constitution rigide',
          definition: 'Constitution qui ne peut être révisée que selon une procédure spéciale.',
        },
        { id: id(8), type: 'article', reference: 'Art. 1103 C. civ.', contenu: 'Les contrats légalement formés…' },
        {
          id: id(9),
          type: 'arret',
          juridiction: 'Cass. civ. 1re',
          date: '2010-01-01',
          faits: 'Des faits.',
          solution: 'La solution retenue.',
          portee: 'Une portée large.',
        },
        { id: '22222222-2222-4222-8222-222222222220', type: 'sticker', nom: 'coeur', x: 0.5, y: 0.2, rotation: 15, taille: 1.2 },
        {
          id: '22222222-2222-4222-8222-222222222221',
          type: 'dessin',
          traits: [{ outil: 'stylo', couleur: '#8E36C9', epaisseur: 2, points: [[0.1, 0.2, 0.5], [0.3, 0.4, 0.8]] }],
        },
      ],
    };

    const resultat = docSchema.safeParse(doc);
    expect(resultat.success).toBe(true);
  });

  it("rejette un bloc malformé (bloc 'texte' sans le champ requis `texte`)", () => {
    const docInvalide = {
      version: 1,
      blocs: [{ id: id(0), type: 'texte' }],
    };

    const resultat = docSchema.safeParse(docInvalide);
    expect(resultat.success).toBe(false);
  });

  it('rejette un id qui ne respecte pas le format UUID', () => {
    const docInvalide = {
      version: 1,
      blocs: [{ id: 'pas-un-uuid', type: 'texte', texte: 'bonjour' }],
    };

    expect(docSchema.safeParse(docInvalide).success).toBe(false);
  });

  it("rejette un encadré contenant un autre encadré (pas d'encadré dans un encadré)", () => {
    const docInvalide = {
      version: 1,
      blocs: [
        {
          id: id(0),
          type: 'encadre',
          titre: 'Étapes clés',
          cadre: 'lilas',
          enfants: [{ id: id(1), type: 'encadre', titre: 'Interdit', cadre: 'rose', enfants: [] }],
        },
      ],
    };

    expect(docSchema.safeParse(docInvalide).success).toBe(false);
  });

  it("accepte un bloc de type inconnu sans faire échouer le document (compatibilité ascendante)", () => {
    const docAvecInconnu = {
      version: 1,
      blocs: [
        { id: id(0), type: 'titre', texte: 'Titre valide' },
        { id: id(1), type: 'video', url: 'https://exemple.test/clip.mp4' },
      ],
    };

    const resultat = docSchema.safeParse(docAvecInconnu);
    expect(resultat.success).toBe(true);
  });

  it('ignore les blocs de type inconnu au rendu (blocsConnus filtre, ne crashe pas)', () => {
    const doc = docSchema.parse({
      version: 1,
      blocs: [
        { id: id(0), type: 'titre', texte: 'Titre valide' },
        { id: id(1), type: 'video', url: 'https://exemple.test/clip.mp4' },
        { id: id(2), type: 'texte', texte: 'Un texte' },
      ],
    });

    const connus = blocsConnus(doc);
    expect(connus).toHaveLength(2);
    expect(connus.every(estBlocConnu)).toBe(true);
    expect(connus.map((b) => b.type)).toEqual(['titre', 'texte']);
  });

  it('rejette une version de document différente de 1', () => {
    const resultat = docSchema.safeParse({ version: 2, blocs: [] });
    expect(resultat.success).toBe(false);
  });

  it('accepte un document sans blocs (document vide)', () => {
    const resultat = docSchema.safeParse({ version: 1, blocs: [] });
    expect(resultat.success).toBe(true);
  });
});
