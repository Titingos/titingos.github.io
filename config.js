/* Catálogo Titingos: aquí se cambia todo. Una categoría nueva = una línea en PAGINAS; la carpeta se crea sola. */
window.CFG = {
  conector: 'https://script.google.com/macros/s/AKfycby1ocWSB4fPeu5UTHY7IkuLBg84GfYeiZlSZa6w3Keffqr2BF5H4Ljy7zE_DePpHSjDeQ/exec', // dirección del conector de solo lectura
  whatsapp: '50558630045',
  pijamas: '/pijamas/', // de aquí sale la foto de los calcetines
  calcetines: true, // Garso no los tiene bien contados: poner false cuando se acaben
};
const CP = "Children's Place", esMc = i => /minecraft/i.test(i.n), esBebe = i => /\dM$|^2-3Y$/.test(i.t);
window.PAGINAS = {
  camisasvestir: { nom: 'Camisas de vestir', sub: "Children's Place originales", es: i => i.c === 'Camisas de Vestir', promo: 'combo', combo: ['jeans'], tipo: 'arriba' },
  polos:         { nom: 'Polos', sub: "Children's Place originales", es: i => i.c === 'Polos', promo: 'combo', combo: ['jeans'], tipo: 'arriba' },
  jeans:         { nom: 'Jeans y khakis', sub: "Children's Place originales", es: i => /^Pantalón/.test(i.c), promo: 'pantalon', combo: ['camisasvestir', 'polos'], tipo: 'pantalon' },
  camisetas:     { nom: 'Camisetas', sub: 'De sus personajes favoritos', es: i => i.c === 'Camisetas' && i.m === 'St Jack' && !esMc(i), promo: 'tresx2', ver: ['minecraft', 'jeans'] },
  nina:          { nom: 'Conjuntos y vestidos de niña', sub: 'Tallas 4 a 12', corto: 'Niña', es: i => i.m === 'Shein' && !esBebe(i), ver: ['pijamas', 'bebe'] },
  bebe:          { nom: 'Ropa de bebé', sub: 'De 12 meses a 3 años', corto: 'Bebé', es: i => i.m === 'Shein' && esBebe(i), ver: ['pijamas', 'calcetines'] },
  minecraft:     { nom: 'Ropa Minecraft', sub: 'Camisetas, conjuntos y pijamas', corto: 'Minecraft', es: i => esMc(i), ver: ['camisetas', 'pijamas'] },
  calcetines:    { nom: 'Calcetines Santa 3D', sub: 'Para bebé', corto: 'Calcetines', es: i => i.c === 'Calcetines', promo: 'calcetin', ver: ['pijamas'], tipo: 'calcetin' },
  pijamas:       { nom: 'Pijamas navideñas 🎄', sub: "Children's Place originales · 100% algodón", corto: 'Pijamas', es: i => i.c === 'Pijamas', promo: 'pijama', ver: ['calcetines', 'nina'], tipo: 'pijama' },
  catalogo:      { nom: 'Catálogo Titingos', sub: 'Toque su talla y arme su pedido', todas: ['pijamas', 'camisasvestir', 'polos', 'jeans', 'nina', 'bebe', 'minecraft', 'camisetas', 'calcetines'] },
};
/* Nombres en español de las pijamas. */
window.PIJAMAS = [
  [/truck/i, 'Camioncito bebé'], [/camper/i, 'Camper térmica'], [/christmas icon/i, 'Christmas Icon'],
  [/toddler.*feliz navidad/i, 'Feliz Navidad bebé'], [/feliz navidad/i, 'Feliz Navidad'],
  [/girls.*gingerbread/i, 'Galletas de jengibre niña'], [/boys.*gingerbread/i, 'Galletas de jengibre niño'],
  [/milk and cookies/i, 'Leche y galletas'], [/nutcracker/i, 'Mameluco Cascanueces'],
  [/microfleece/i, 'Merry Christmas microfleece'], [/toddler.*dream fleece/i, 'Merry Christmas fleece bebé'], [/dream fleece/i, 'Merry Christmas fleece'],
  [/minecraft/i, 'Pijama Minecraft'], [/monster/i, 'Monstruos bebé'], [/nightmare/i, 'Nightmare Before Christmas'],
  [/polar bear/i, 'Osos polares'], [/christmas dogs/i, 'Perritos navideños'], [/santa dancing/i, 'Santa bailando, brilla'],
  [/sonic/i, 'Pijama Sonic'], [/tis' the season/i, 'Tis the Season, brilla'], [/santa sleigh/i, 'Trineo de Santa'],
];
window.COLORES = { white: 'blanca', ltbluoxfrd: 'celeste', brook: 'celeste', 'red ochre': 'roja', classicred: 'roja', ruby: 'roja', nautico: 'azul marino', 'new navy': 'azul marino', 'new yellow': 'amarilla', redwood: 'vino', rubine: 'vino', sparklpink: 'rosada', flax: 'khaki', sandwash: 'beige', black: 'negra' };
