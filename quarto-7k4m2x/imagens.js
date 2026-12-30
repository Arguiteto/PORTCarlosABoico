// tudo que muda de um cliente para outro fica aqui
window.IMAGENS={pano:{abrir:1},pranchas:['prancha_1.webp','prancha_2.webp','prancha_3.webp'],
 // escaneamento do espaco: {arquivo:'hoje.glb',matriz:[16 numeros do alinhamento]}. Sem ele, o botao Hoje nao aparece
 hoje:null,
 amostras:{mdf:'MDF amadeirado',linho:'Linho verde',sage:'Sálvia',creme:'Creme',espelho:'Espelho',led:'LED 4000K',tomada:'Tomada',piso:'Piso branco',preto:'Preto fosco'},
 // cada render com os materiais que aparecem nele
 fotos:[['foto_abrir_bancada.webp','Bancada',['mdf','sage','creme','espelho','led','piso']],
  ['foto_abrir_porta.webp','Porta',['mdf','espelho','sage','creme','tomada','piso']],
  ['foto_abrir_cama.webp','Cama',['linho','mdf','sage','creme','led','preto']],
  ['foto_abrir_cabeceira.webp','Cabeceira',['linho','sage','mdf','creme','led','tomada']],
  ['foto_abrir_teto.webp','Teto',['creme','sage','led','linho','mdf','preto']]]};
// camera do 360 no quarto, em metros; inicio: para onde se olha ao abrir, em graus
window.PANO_AJUSTE={camera:[1.52,1.38,1.5],giro:0,espelha:false,inicio:0};
