const TEMPOS_LITURGICOS = {
  advento: {
    nome: 'Advento',
    corHex: '#7e22ce',
    badgeBg: 'bg-purple-50 text-purple-900 border-purple-200'
  },
  natal: {
    nome: 'Natal',
    corHex: '#fbbf24',
    badgeBg: 'bg-amber-50 text-amber-900 border-amber-300'
  },
  comum: {
    nome: 'Tempo Comum',
    corHex: '#047857',
    badgeBg: 'bg-emerald-50 text-emerald-900 border-emerald-200'
  },
  quaresma: {
    nome: 'Quaresma',
    corHex: '#581c87',
    badgeBg: 'bg-purple-100 text-purple-950 border-purple-300'
  },
  pascoa: {
    nome: 'Páscoa',
    corHex: '#eab308',
    badgeBg: 'bg-yellow-50 text-yellow-900 border-yellow-300'
  },
  padroeiro: {
    nome: 'São Sebastião',
    corHex: '#b91c1c',
    badgeBg: 'bg-red-50 text-red-900 border-red-200'
  }
};

const ARQUIVOS_RECENTES = [
  {
    id: 1,
    titulo: 'Novena e Festa de São Sebastião — Repertório Oficial',
    subtitulo: 'Hino do Padroeiro, Entrada, Ofertório, Comunhão e Canto Final para as noites da Festa.',
    tempo: 'padroeiro',
    tipo: 'PDF + Cifras',
    data: '14 Dez 2026',
    tamanho: '',
    tom: 'Lá Maior (A)',
    arquivoUrl: '',
    destaque: true
  },
  {
    id: 2,
    titulo: 'Domingo do Tempo Comum — Folha de Canto Completa',
    subtitulo: 'Sugestões litúrgicas para Entrada, Ato Penitencial, Salmo Responsorial, Ofertório e Comunhão.',
    tempo: 'comum',
    tipo: 'Folha + Cifras',
    data: '10 Dez 2026',
    tamanho: '',
    tom: 'Sol Maior (G)',
    arquivoUrl: '',
    destaque: true
  },
  {
    id: 3,
    titulo: 'Tempo do Advento — Cantos de Preparação e Esperança',
    subtitulo: 'Repertório próprio para os quatro domingos do Advento, com aclamações e refrões meditativos.',
    tempo: 'advento',
    tipo: 'Caderno Cifrado',
    data: '02 Dez 2026',
    tamanho: '',
    tom: 'Mi Menor (Em)',
    arquivoUrl: '',
    destaque: false
  }
];

const AVISOS_ARTIGOS = [
  {
    id: 101,
    categoria: 'Aviso do Ministério',
    titulo: 'Ensaio Geral para a Festa de São Sebastião',
    resumo: 'Convidamos todos os salmistas, instrumentistas e equipes de canto para o ensaio preparatório na Igreja Matriz.',
    conteudo: 'Convidamos todos os salmistas, instrumentistas e equipes de canto da Paróquia de São Sebastião para o ensaio geral do repertório da Novena e Solenidade do nosso Padroeiro. Tragam seus cadernos cifrados.',
    data: '14 Dez 2026',
    autor: 'Coordenação de Música'
  },
  {
    id: 102,
    categoria: 'Formação Litúrgica',
    titulo: 'Orientações sobre os Cantos Próprios de Cada Tempo',
    resumo: 'Como escolher com fidelidade litúrgica os cantos da celebração respeitando o espírito de cada tempo da Igreja.',
    conteudo: 'A música litúrgica não é mero adorno da celebração, mas parte integrante da ação sagrada. Ao preparar o repertório dominical, observe sempre as antífonas do Missal e o caráter próprio do tempo litúrgico.',
    data: '08 Dez 2026',
    autor: 'Ministério de Música'
  }
];