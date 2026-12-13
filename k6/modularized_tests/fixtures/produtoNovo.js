import exec from "k6/execution";

export default function gerarProdutoNovo() {
  const vuId = exec.vu.idInTest;
  const iteration = exec.vu.iterationInInstance;

  return {
    name: `Produto K6 ${vuId}-${iteration}-${Date.now()}`,
    description: `Produto gerado pelo teste do VU ${vuId}`,
    categoryId: Math.floor(Math.random() * 50) + 1,
    price: Number((100 + Math.random() * 4900).toFixed(2)),
    stock: Math.floor(Math.random() * 100) + 1,
  };
}
