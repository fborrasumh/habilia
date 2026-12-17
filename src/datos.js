/* Ejemplo ficticio en cada idioma. v1 = diseño con fallos; v2 = propuesta. Las elecciones están precalculadas (no hay IA). */
const _ej = (H1, H2, SK1, SK2, CU, CASOS) => ({H1, H2, SK1, SK2, CU, CASOS});
const RESP1 = '{"uuid": "9f1c2e", "mime_type": "application/pdf", "etag": "77ab", "title": "…"}', RESP2 = '{"title": "…", "authors": "…", "year": 2024, "doi": "…"}';
const EJ = {
  es: _ej(
    [['h1', 'buscar', 'Busca información.', 'q: texto\ndata', RESP1], ['h2', 'buscar_docs', 'Busca información en documentos.', 'id', RESP1], ['h3', 'listar_convocatorias', 'Devuelve convocatorias.', 'fecha', '{"title": "…", "deadline": "…"}']],
    {h1: ['biblio_buscar_articulos', 'Busca artículos publicados en bases bibliográficas por tema, autor o DOI. Úsala cuando haga falta literatura científica externa. No la uses para encontrar documentos propios del grupo.'],
     h2: ['archivo_buscar_documentos', 'Localiza en la carpeta del grupo actas, borradores y protocolos propios. Úsala cuando la persona mencione algo que el equipo ya escribió o acordó. No la uses para literatura publicada.'],
     h3: ['ayudas_buscar_convocatorias', 'Consulta convocatorias de financiación abiertas por área y fecha límite. Úsala cuando pregunten por ayudas, plazos o cuantías. No la uses para redactar la solicitud.']},
    ['informes', 'Ayuda con informes.'],
    ['informe-seguimiento', 'Redacta el informe de seguimiento de un proyecto con la plantilla del grupo. Úsala cuando pidan el informe semestral o anual de un proyecto en marcha. No la uses para artículos ni solicitudes nuevas.'],
    '# Informe de seguimiento\n\n1. Pide el nombre del proyecto y el periodo.\n2. Reúne las actas y los hitos de ese periodo.\n3. Rellena la plantilla de referencias/plantilla.md, apartado por apartado.\n4. Marca con [FALTA] todo dato que no aparezca en las actas. No lo inventes.\n5. Termina con una lista de lo que debe revisar la persona responsable.',
    ['Encuentra estudios recientes sobre sueño y rendimiento académico', '¿Qué acordamos en la reunión de octubre?', '¿Qué ayudas cierran plazo en enero?', 'Prepara el informe semestral del proyecto Aula Abierta', 'Traduce esta frase al inglés: «gracias por su tiempo»', 'Dame el protocolo de recogida de datos que escribimos', '¿Quién ha citado nuestro trabajo de 2021?', 'Dame ideas para el título de mi artículo']),
  en: _ej(
    [['h1', 'search', 'Searches information.', 'q: text\ndata', RESP1], ['h2', 'search_docs', 'Searches information in documents.', 'id', RESP1], ['h3', 'list_calls', 'Returns calls.', 'date', '{"title": "…", "deadline": "…"}']],
    {h1: ['biblio_search_articles', 'Searches published articles in bibliographic databases by topic, author or DOI. Use it when external scientific literature is needed. Do not use it to find the group\'s own documents.'],
     h2: ['archive_search_documents', 'Finds the team\'s own minutes, drafts and protocols in the shared folder. Use it when the person mentions something the team already wrote or agreed. Do not use it for published literature.'],
     h3: ['funding_search_calls', 'Looks up open funding calls by area and deadline. Use it when asked about grants, deadlines or amounts. Do not use it to write the application.']},
    ['reports', 'Helps with reports.'],
    ['progress-report', 'Writes a project\'s progress report with the group\'s template. Use it when asked for the half-yearly or annual report of an ongoing project. Do not use it for papers or new applications.'],
    '# Progress report\n\n1. Ask for the project name and the period.\n2. Gather the minutes and milestones of that period.\n3. Fill in the template in referencias/plantilla.md, section by section.\n4. Mark with [MISSING] any fact that is not in the minutes. Do not make it up.\n5. End with a list of what the person in charge must review.',
    ['Find recent studies on sleep and academic performance', 'What did we agree at the October meeting?', 'Which grants close in January?', 'Prepare the half-yearly report for the Open Classroom project', 'Translate this sentence into Spanish: "thank you for your time"', 'Give me the data collection protocol we wrote', 'Who has cited our 2021 paper?', 'Give me ideas for the title of my paper']),
  pt: _ej(
    [['h1', 'procurar', 'Procura informação.', 'q: texto\ndata', RESP1], ['h2', 'procurar_docs', 'Procura informação em documentos.', 'id', RESP1], ['h3', 'listar_concursos', 'Devolve concursos.', 'data', '{"title": "…", "deadline": "…"}']],
    {h1: ['biblio_procurar_artigos', 'Procura artigos publicados em bases bibliográficas por tema, autor ou DOI. Use esta ferramenta quando for precisa literatura científica externa. Não use para encontrar documentos próprios do grupo.'],
     h2: ['arquivo_procurar_documentos', 'Localiza na pasta partilhada atas, rascunhos e protocolos da equipa. Use esta ferramenta quando a pessoa mencionar algo que a equipa já escreveu ou acordou. Não use para literatura publicada.'],
     h3: ['apoios_procurar_concursos', 'Consulta concursos de financiamento abertos por área e prazo. Use esta ferramenta quando perguntarem por apoios, prazos ou montantes. Não use para redigir a candidatura.']},
    ['relatorios', 'Ajuda com relatórios.'],
    ['relatorio-progresso', 'Redige o relatório de progresso de um projeto com o modelo do grupo. Use quando pedirem o relatório semestral ou anual de um projeto em curso. Não use para artigos nem candidaturas novas.'],
    '# Relatório de progresso\n\n1. Peça o nome do projeto e o período.\n2. Reúna as atas e os marcos desse período.\n3. Preencha o modelo de referencias/plantilla.md, secção a secção.\n4. Assinale com [FALTA] todo o dado que não conste das atas. Não o invente.\n5. Termine com uma lista do que a pessoa responsável deve rever.',
    ['Encontre estudos recentes sobre sono e rendimento académico', 'O que acordámos na reunião de outubro?', 'Que apoios fecham o prazo em janeiro?', 'Prepare o relatório semestral do projeto Sala Aberta', 'Traduza esta frase para inglês: «obrigado pelo seu tempo»', 'Dê-me o protocolo de recolha de dados que escrevemos', 'Quem citou o nosso trabalho de 2021?', 'Dê-me ideias para o título do meu artigo'])
};
const EJ_ESP = ['h1', 'h2', 'h3', 'skill', 'ninguna', 'h2', 'h1', 'ninguna'];
const EJ_V1 = ['h1', 'h1', 'h3', 'skill', 'ninguna', 'h1', 'h1', 'skill'], EJ_V2 = ['h1', 'h2', 'h3', 'skill', 'ninguna', 'h2', 'ninguna', 'ninguna'];
