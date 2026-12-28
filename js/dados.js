/* Textos e dados do site. É aqui que se acrescentam obras, marcas e avisos. */
window.RC = window.RC || {};

RC.CONFIG = {
  /* Recebe o formulário quando o site está em rcautomacao.pt. Se falhar, abre o e-mail da pessoa. */
  formulario: 'enviar.php',
  /* Dias em que a empresa está fechada. "ate" é o último dia fechado. */
  fechos: [{ de: '2026-12-21', ate: '2027-01-03', texto: 'Fechados para inventário. Reabrimos a 4 de Janeiro.' }]
};

const G = RC_LOGO.new.glyphs;
RC.SINAIS = {
  quadros: { box: '64.6 .58 17.6 17.6', d: G[0] },
  energia: { box: '84.63 .58 17.6 17.6', d: G[1] },
  automacao: { box: '104.73 .58 17.6 17.6', d: G[2] },
  manutencao: { box: '124.84 .58 17.6 17.6', d: G[3] },
  domotica: { box: '0 0 17.6 17.6', d: 'M4.7 4.7H12.9V12.9H4.7Z M5.6 5.6V12H12V5.6Z' },
  equipamento: { box: '0 0 17.6 17.6', d: 'M5.3 4.7L8.8 8.2 12.3 4.7 12.9 5.3 9.4 8.8 12.9 12.3 12.3 12.9 8.8 9.4 5.3 12.9 4.7 12.3 8.2 8.8 4.7 5.3Z' }
};
RC.sinal = k => `<svg class="sinal" viewBox="${RC.SINAIS[k].box}" aria-hidden="true"><path fill-rule="evenodd" d="${RC.SINAIS[k].d}"/></svg>`;

RC.AREAS = [
  { id: 'quadros', manchete: 'Montamos quadros eléctricos', nome: 'Quadros eléctricos', img: 'quadros-bt', curto: 'Projecto e montagem de quadros de baixa tensão',
    txt: 'Projecto e montagem de quadros de baixa tensão. Saem ensaiados, segundo as normas em vigor, com declaração de conformidade, telas finais, lista de circuitos e o selo de qualidade RC.',
    lista: ['Edifícios de serviços', 'Automação', 'Coluna', 'Armários de distribuição', 'Provisórios de obra', 'Baterias de condensadores', 'Bombagem'] },
  { id: 'energia', manchete: 'Baixamos o consumo de energia', nome: 'Eficiência energética', img: 'ecm', curto: 'Fotovoltaico, baterias e gestão do consumo',
    txt: 'Analisamos cada instalação por inteiro e propomos só o que faz baixar o consumo de energia eléctrica.',
    lista: ['Painéis fotovoltaicos', 'Aerogeradores', 'Turbinas hidráulicas', 'Baterias de condensadores', 'Revisão de tarifários', 'Postos de transformação de cliente', 'Gestão de grandes consumos'] },
  { id: 'automacao', manchete: 'Automatizamos fábricas e águas', nome: 'Automação industrial e GTC', img: 'bombas', curto: 'Águas, fábricas e edifícios, chave na mão',
    txt: 'Obras chave na mão para águas, fábricas e gestão técnica centralizada de edifícios. Projecto, instalação e programação feitos pela mesma equipa.',
    lista: ['Gestão técnica centralizada', 'Máquinas industriais', 'Centrais de betão e betuminoso', 'Hotelaria', 'Controlo remoto de instalações', 'Monitorização de energia'] },
  { id: 'manutencao', manchete: 'Mantemos a indústria a andar', nome: 'Manutenção industrial', img: 'comando', curto: 'Avarias em automação, protecção e controlo',
    txt: 'Equipa preparada para avarias em automação, protecção e controlo: fábricas, oficinas, estações elevatórias, tratamento de água e outras instalações industriais.',
    lista: ['Autómatos de várias marcas', 'Quadros de comando', 'Quadros de protecção', 'CNC', 'Variação de velocidade', 'Programação de equipamentos', 'Postos de transformação', 'Sistemas fotovoltaicos'] },
  { id: 'domotica', nome: 'Domótica', img: 'arieiro', curto: 'Casas KNX feitas à medida',
    txt: 'Sistemas KNX à medida de cada cliente, com acesso por Alexa, Google Home ou Apple Home. Ligados às energias renováveis, reduzem ainda mais o consumo.',
    lista: ['Iluminação LED, dimável e RGB', 'Estores, cortinas e telas', 'Portas', 'Ar condicionado e ventilação', 'Rega', 'Piscina', 'Águas quentes sanitárias', 'Vídeo porteiro e CCTV', 'Intrusão e incêndio', 'Fotovoltaico'] },
  { id: 'equipamento', nome: 'Equipamento de baixa tensão e comando', img: 'automacao', curto: 'Material em stock até 630 A',
    txt: 'Venda de material em stock, até 630 A.',
    lista: ['Provisórios de obra', 'Armários equipados', 'Quadros de contagem com TI', 'Invólucros modulares', 'Protecção de baixa tensão', 'Protecção e controlo de motores', 'Variadores de velocidade', 'Arrancadores progressivos', 'Acessórios para quadros', 'Cabos técnicos, de sinal e de potência', 'UPS', 'Geradores'] }
];

const QUADRO = 'Projectamos e montamos à medida quadros de baixa tensão, de automação, de coluna, de passeio e provisórios de obra. Todos saem de fábrica ensaiados e com a documentação legal.';
/* r: proporção na grelha (largura / altura) */
RC.OBRAS = [
  { nome: 'Empresa de Cervejas da Madeira', cat: 'energia', kw: '750 kW', img: 'ecm', r: 1.5, yt: '2ePO1uxN2OI',
    txt: 'Instalação de 750 kW em fotovoltaico. À data da obra, passou a ser a segunda maior UPAC da Região Autónoma da Madeira em potência instalada.' },
  { nome: 'Hotel Pestana Promenade', cat: 'energia', kw: '228 kW', img: 'promenade', r: 1.75, yt: 'QWDRmqBwIRw',
    txt: 'Instalação de 228 kW em fotovoltaico. O desafio foi instalar o sistema sem prejudicar a estética do edifício, e foi cumprido.' },
  { nome: 'Estação Elevatória dos Socorridos', cat: 'automacao', img: 'socorridos', r: 1.75,
    txt: 'Automação de uma estação elevatória para a ARM, um cliente exigente na elevação, transporte e tratamento de águas na Madeira.' },
  { nome: 'ETAR de Câmara de Lobos', cat: 'automacao', img: 'etar', r: 1.15, yt: 'DJr4saAgHQE',
    txt: 'Obra complexa pela geografia e pela localização, no centro da zona nobre da cidade. Obrigou a um controlo muito apertado de toda a instalação, feito pela automação e pela programação.' },
  { nome: 'Moradia Arieiro', cat: 'domotica', img: 'arieiro', r: 1.7, yt: 'T8Ip3HHm3hE',
    txt: 'Sistema KNX que controla iluminação, estores, portas automáticas, rega, ar condicionado e toalheiros. Integra vídeo porteiro, CCTV, alarme de intrusão e produção fotovoltaica, e permite criar cenários.' },
  { nome: 'Moradia JPII', cat: 'domotica', img: 'jpii', r: 1.35, yt: 'Nx0s63zgrRE',
    txt: 'Uma moradia eficiente e moderna, com KNX a controlar iluminação, estores, portas, clarabóias, rega, ar condicionado, toalheiros, bombas de calor e da piscina e corte geral de água.' },
  { nome: 'Quadros de automação', cat: 'quadros', img: 'automacao', r: 1.5, txt: QUADRO },
  { nome: 'Quadros de baixa tensão', cat: 'quadros', img: 'quadros-bt', r: 1.9, txt: QUADRO },
  { nome: 'Quadros de coluna', cat: 'quadros', img: 'quadros-coluna', r: 1.6, txt: QUADRO },
  { nome: 'Quadros provisórios de obra', cat: 'quadros', img: 'quadros-obra', r: 1.7, txt: QUADRO }
];
RC.CATS = [['', 'Todas'], ['automacao', 'Automação e GTC'], ['energia', 'Energia'], ['domotica', 'Domótica'], ['quadros', 'Quadros']];

RC.PASSOS = [
  ['Projectamos', 'Desenhamos a instalação e os quadros à medida de cada obra.'],
  ['Montamos', 'Os quadros são montados por nós e saem ensaiados, com toda a documentação.'],
  ['Programamos', 'Autómatos, gestão técnica centralizada e casas KNX.'],
  ['Mantemos', 'Equipa preparada para avarias em fábricas, águas e edifícios.']
];

RC.HISTORIA = [
  { s: 'quadros', ano: '2010', t: 'Constituída a 12 de Abril, no Funchal. O primeiro logótipo já trazia os sinais, na base.', logo: 'antigo' },
  { s: 'energia', ano: '2021', t: '31 trabalhadores e duas grandes obras, na Empresa de Cervejas da Madeira e na ARM. Em Fevereiro, o Presidente do Governo Regional visita a empresa.', url: 'https://www.dnoticias.pt/2021/2/19/251343-engenharia-eletrotecnica-tem-empresa-de-ponta-na-madeira/', lig: 'Ler a notícia no DIÁRIO', img: 'ecm' },
  { s: 'automacao', ano: '2023', t: 'O logótipo de hoje. Os sinais ganham um quadro cada um e passam a encabeçar o nome.', logo: 'novo' },
  { s: 'manutencao', ano: '2026', t: 'Contrato com a ARM para o sistema solar da Central Dessalinizadora do Porto Santo, ganho entre 15 propostas.' }
];

RC.MARCAS = [
  ['Schneider Electric', 'Phoenix Contact', 'Legrand', 'Zennio', 'Siemens', 'Eaton', 'Circutor', 'Teknomega', 'Lovato Electric', 'nVent Hoffman', 'Frer'],
  ['Tesla Powerwall', 'Huawei Solar', 'SMA', 'Victron Energy', 'Growatt', 'Selec', 'PCE Merz', 'ETI', 'PCE', 'Mor']
];
