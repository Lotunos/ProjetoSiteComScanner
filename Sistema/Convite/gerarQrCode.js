const BLOCOS_EC_NIVEL_L = [
  null,
  [[19, 7]],
  [[34, 10]],
  [[55, 15]],
  [[80, 20]],
  [[108, 26]],
  [[68, 18], [68, 18]],
  [[78, 20], [78, 20]],
  [[97, 24], [97, 24]],
  [[116, 30], [116, 30]],
  [[68, 18], [68, 18], [69, 18], [69, 18]]
];

const POSICOES_ALINHAMENTO = [
  null,
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50]
];

function multiplicarGF(a, b) {
  let produto = 0;
  for (let bit = 7; bit >= 0; bit--) {
    produto = (produto << 1) ^ ((produto >>> 7) * 0x11d);
    produto ^= ((b >>> bit) & 1) * a;
  }
  return produto;
}

function calcularBCH(valor, polinomio) {
  let resto = valor;
  const tamanhoPolinomio = Math.floor(Math.log2(polinomio)) + 1;
  while (Math.floor(Math.log2(resto)) + 1 >= tamanhoPolinomio) {
    resto ^= polinomio << (Math.floor(Math.log2(resto)) + 1 - tamanhoPolinomio);
  }
  return resto;
}

function criarDados(bytes, versao) {
  const blocos = BLOCOS_EC_NIVEL_L[versao];
  const totalDados = blocos.reduce((total, [dados]) => total + dados, 0);
  const tamanhoContador = versao < 10 ? 8 : 16;
  const bits = [];

  const adicionarBits = (valor, quantidade) => {
    for (let bit = quantidade - 1; bit >= 0; bit--) {
      bits.push((valor >>> bit) & 1);
    }
  };

  adicionarBits(0b0100, 4);
  adicionarBits(bytes.length, tamanhoContador);
  bytes.forEach((byte) => adicionarBits(byte, 8));

  const capacidade = totalDados * 8;
  for (let i = 0; i < Math.min(4, capacidade - bits.length); i++) bits.push(0);
  while (bits.length % 8) bits.push(0);

  const dados = [];
  for (let i = 0; i < bits.length; i += 8) {
    dados.push(bits.slice(i, i + 8).reduce((valor, bit) => (valor << 1) | bit, 0));
  }
  for (let preenchimento = 0; dados.length < totalDados; preenchimento++) {
    dados.push(preenchimento % 2 === 0 ? 0xec : 0x11);
  }

  return intercalarBlocos(dados, blocos);
}

function intercalarBlocos(dados, blocos) {
  const grupos = [];
  let inicio = 0;
  let maiorBloco = 0;
  let maiorEC = 0;

  blocos.forEach(([tamanhoDados, tamanhoEC]) => {
    const blocoDados = dados.slice(inicio, inicio + tamanhoDados);
    inicio += tamanhoDados;
    grupos.push({ dados: blocoDados, ec: calcularEC(blocoDados, tamanhoEC) });
    maiorBloco = Math.max(maiorBloco, tamanhoDados);
    maiorEC = Math.max(maiorEC, tamanhoEC);
  });

  const resultado = [];
  for (let i = 0; i < maiorBloco; i++) {
    grupos.forEach((grupo) => {
      if (i < grupo.dados.length) resultado.push(grupo.dados[i]);
    });
  }
  for (let i = 0; i < maiorEC; i++) {
    grupos.forEach((grupo) => {
      if (i < grupo.ec.length) resultado.push(grupo.ec[i]);
    });
  }
  return resultado;
}

function calcularEC(dados, tamanho) {
  let polinomio = [1];
  let raiz = 1;

  for (let i = 0; i < tamanho; i++) {
    const proximo = Array(polinomio.length + 1).fill(0);
    polinomio.forEach((coeficiente, indice) => {
      proximo[indice] ^= coeficiente;
      proximo[indice + 1] ^= multiplicarGF(coeficiente, raiz);
    });
    polinomio = proximo;
    raiz = multiplicarGF(raiz, 2);
  }

  const resto = Array(tamanho).fill(0);
  dados.forEach((byte) => {
    const fator = byte ^ resto[0];
    resto.shift();
    resto.push(0);
    resto.forEach((_, indice) => {
      resto[indice] ^= multiplicarGF(polinomio[indice + 1], fator);
    });
  });
  return resto;
}

function montarMatriz(bytes, versao) {
  const tamanho = 17 + versao * 4;
  const matriz = Array.from({ length: tamanho }, () => Array(tamanho).fill(false));
  const reservado = Array.from({ length: tamanho }, () => Array(tamanho).fill(false));

  function definirFuncao(x, y, valor) {
    if (x < 0 || y < 0 || x >= tamanho || y >= tamanho) return;
    matriz[y][x] = Boolean(valor);
    reservado[y][x] = true;
  }

  function padraoLocalizador(centroX, centroY) {
    for (let dy = -1; dy <= 7; dy++) {
      for (let dx = -1; dx <= 7; dx++) {
        const x = centroX + dx;
        const y = centroY + dy;
        const dentro = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6;
        const escuro = dentro && (
          dx === 0 || dx === 6 || dy === 0 || dy === 6 ||
          (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4)
        );
        definirFuncao(x, y, escuro);
      }
    }
  }

  padraoLocalizador(0, 0);
  padraoLocalizador(tamanho - 7, 0);
  padraoLocalizador(0, tamanho - 7);

  for (let i = 8; i < tamanho - 8; i++) {
    definirFuncao(i, 6, i % 2 === 0);
    definirFuncao(6, i, i % 2 === 0);
  }

  POSICOES_ALINHAMENTO[versao].forEach((centroY) => {
    POSICOES_ALINHAMENTO[versao].forEach((centroX) => {
      if (reservado[centroY][centroX]) return;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          definirFuncao(
            centroX + dx,
            centroY + dy,
            Math.max(Math.abs(dx), Math.abs(dy)) !== 1
          );
        }
      }
    });
  });

  if (versao >= 7) {
    const informacao = (versao << 12) | calcularBCH(versao << 12, 0x1f25);
    for (let i = 0; i < 18; i++) {
      const bit = ((informacao >>> i) & 1) !== 0;
      const a = tamanho - 11 + (i % 3);
      const b = Math.floor(i / 3);
      definirFuncao(a, b, bit);
      definirFuncao(b, a, bit);
    }
  }

  for (let i = 0; i < 15; i++) {
    let x;
    let y;
    if (i < 6) {
      x = 8;
      y = i;
    } else if (i < 8) {
      x = 8;
      y = i + 1;
    } else if (i === 8) {
      x = 7;
      y = 8;
    } else {
      x = 14 - i;
      y = 8;
    }
    definirFuncao(x, y, false);

    if (i < 8) {
      definirFuncao(tamanho - 1 - i, 8, false);
    } else {
      definirFuncao(8, tamanho - 15 + i, false);
    }
  }
  definirFuncao(8, tamanho - 8, true);

  const codigo = criarDados(bytes, versao);
  let indiceBit = 0;
  let subir = true;
  for (let direita = tamanho - 1; direita >= 1; direita -= 2) {
    if (direita === 6) direita--;
    for (let passo = 0; passo < tamanho; passo++) {
      const y = subir ? tamanho - 1 - passo : passo;
      for (let deslocamento = 0; deslocamento < 2; deslocamento++) {
        const x = direita - deslocamento;
        if (reservado[y][x]) continue;

        const byte = codigo[Math.floor(indiceBit / 8)] || 0;
        const bit = indiceBit < codigo.length * 8
          ? ((byte >>> (7 - (indiceBit % 8))) & 1) !== 0
          : false;
        matriz[y][x] = bit !== ((x + y) % 2 === 0);
        indiceBit++;
      }
    }
    subir = !subir;
  }

  const dadosFormato = (0b01 << 3);
  const formato = ((dadosFormato << 10) | calcularBCH(dadosFormato << 10, 0x537)) ^ 0x5412;
  for (let i = 0; i < 15; i++) {
    const bit = ((formato >>> i) & 1) !== 0;
    let x;
    let y;
    if (i < 6) {
      x = 8;
      y = i;
    } else if (i < 8) {
      x = 8;
      y = i + 1;
    } else if (i === 8) {
      x = 7;
      y = 8;
    } else {
      x = 14 - i;
      y = 8;
    }
    matriz[y][x] = bit;
    if (i < 8) {
      matriz[8][tamanho - 1 - i] = bit;
    } else {
      matriz[tamanho - 15 + i][8] = bit;
    }
  }
  matriz[tamanho - 8][8] = true;

  return matriz;
}

export function criarQRCodeSVG(texto) {
  const bytes = new TextEncoder().encode(texto);
  const versao = BLOCOS_EC_NIVEL_L.findIndex((blocos, indice) => {
    if (!blocos) return false;
    const tamanhoDados = blocos.reduce((total, [tamanho]) => total + tamanho, 0);
    const tamanhoContador = indice < 10 ? 8 : 16;
    return 4 + tamanhoContador + bytes.length * 8 <= tamanhoDados * 8;
  });

  if (versao < 1) {
    throw new Error("Os dados do convite são muito longos para gerar o QR Code.");
  }

  const matriz = montarMatriz(bytes, versao);
  const tamanho = matriz.length;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `-4 -4 ${tamanho + 8} ${tamanho + 8}`);
  svg.setAttribute("width", "256");
  svg.setAttribute("height", "256");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "QR Code do convite");

  const fundo = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  fundo.setAttribute("x", "-4");
  fundo.setAttribute("y", "-4");
  fundo.setAttribute("width", String(tamanho + 8));
  fundo.setAttribute("height", String(tamanho + 8));
  fundo.setAttribute("fill", "#ffffff");

  const caminho = [];
  matriz.forEach((linha, y) => {
    linha.forEach((escuro, x) => {
      if (escuro) caminho.push(`M${x} ${y}h1v1h-1z`);
    });
  });
  const modulos = document.createElementNS("http://www.w3.org/2000/svg", "path");
  modulos.setAttribute("d", caminho.join(""));
  modulos.setAttribute("fill", "#29231f");

  svg.append(fundo, modulos);
  return svg;
}
