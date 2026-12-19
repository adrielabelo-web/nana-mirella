/*
  Tudo que muda na página fica aqui. Não precisa mexer nos outros arquivos.
*/
window.NANA_CONFIG = {
  // Link gerado no botão "Get Affiliate Link" do ClickBank (Encrypted HopLink).
  // Conferido em 18/12/2026 com o texto copiado do painel.
  // Deixe sem parâmetros: a página acrescenta os da visita (veja PARAM_MAP abaixo).
  // Se ficar vazio ou inválido, os botões não levam a lugar nenhum
  // e aparece uma faixa de aviso no pé da página.
  HOPLINK: "https://c72058dc36k9mmfrjjqm28bxd8.hop.clickbank.net/",

  // VSL final recebida em 19/12/2026 (Nana_Mirella_VSL.mp4, 2min33). Comprimida para 720x1280,
  // H.264 com AAC, perto de 1,1 Mbps e "faststart" (começa a tocar antes de baixar tudo): 21 MB.
  // Com muito tráfego, hospede o vídeo fora do GitHub (Bunny, Cloudflare R2) e ponha o endereço aqui.
  VIDEO_SRC: "assets/vsl.mp4",

  // Quadro de 2min20 da VSL (ela sorrindo, sem legenda na imagem), 720x1280, 42 KB.
  VIDEO_POSTER: "assets/poster.jpg",

  // A VSL já tem a legenda gravada na imagem: uma legenda .vtt por cima ficaria duplicada.
  // Para usar legenda separada num vídeo sem legenda, ponha o endereço do .vtt aqui.
  VIDEO_CAPTIONS: "",

  // Se preencher, o player externo entra no lugar do vídeo local.
  // Aceita o endereço do iframe (https://...) ou o código de embed inteiro.
  // Com player externo, os eventos de 25, 50 e 75% não são medidos por esta página.
  VIDEO_EMBED: "",

  // Se maior que zero, os botões só aparecem depois desse tempo de vídeo assistido.
  // Com player externo, conta o tempo desde que a página abriu.
  // Se o vídeo der erro ou o main.js falhar, os botões aparecem mesmo assim.
  CTA_DELAY_SECONDS: 0,

  // Só números. Vazio = nenhum pixel é carregado.
  // Pixel da página da Nana, trocado em 19/12/2026 (o anterior era 1909643426830781).
  // Eventos: PageView ao abrir, VSL25, VSL50 e VSL75 no vídeo, e InitiateCheckout no clique
  // de um dos botões (uma vez por sessão; na prática é a saída para a página do produtor, não um checkout).
  META_PIXEL_ID: "1674963440786472",

  // Parâmetros da página que seguem junto para o destino quando a pessoa clica.
  // Os que o hoplink já tiver não são alterados.
  // O produtor pede aff_sub1 em vez de tid para rastreamento, por isso os dois estão na lista.
  // fbclid segue com o nome original: a integração Meta do ClickBank (API de Conversões)
  // só liga a venda ao clique do anúncio se receber "fbclid" no hoplink.
  PASS_PARAMS: ["utm_source", "utm_campaign", "utm_content", "tid", "aff_sub1", "fbclid"],

  // Tradução para os nomes de rastreamento do ClickBank: "nome na página": "nome no destino".
  // traffic_source e traffic_type foram confirmados no link gerado pelo painel.
  // TODO: campaign, creative, ad e extclid vêm dos rótulos da tela "My Tracking Link"
  // e ainda não foram confirmados num link gerado.
  PARAM_MAP: {
    utm_source: "traffic_source",
    utm_medium: "traffic_type",
    utm_campaign: "campaign",
    utm_content: "creative",
    utm_term: "ad",
    fbclid: "extclid"
  }
};
