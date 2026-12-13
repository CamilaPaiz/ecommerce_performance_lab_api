import http from "k6/http";
import { check, sleep } from "k6";
import { SharedArray } from "k6/data";
import { Trend, Counter } from "k6/metrics";
import realizarLogin from "../helpers/requests/login.js";
import criarProduto from "../helpers/requests/postProduct.js";
import gerarProdutoNovo from "../fixtures/produtoNovo.js";

const baseUrl = __ENV.BASE_URL || "http://localhost:3000";

const productGetDuration = new Trend("product_get_duration");
const productget_reqs = new Counter("product_get_requests");
const productPostDuration = new Trend("product_post_duration");

const produtos = new SharedArray("products", function () {
  return JSON.parse(open("../fixtures/dados.json")).map((produto, index) => ({
    ...produto,
    id: index + 1,
  }));
});

export const options = {
  stages: [
    { duration: "5s", target: 10 },
    { duration: "10s", target: 10 },
    { duration: "6s", target: 0 },
  ],
  thresholds: {
    http_req_failed: ["rate<=0.01"],
    http_req_duration: ["avg<=400"],
    product_get_duration: ["avg<=400"],
    product_post_duration: ["avg<=400"],
  },
};

export function setup() {
  let resLogin = realizarLogin("admin@ecommerce.local", "123456");
  return resLogin.json("token");
}

export default function (data) {
  const produto = produtos[Math.floor(Math.random() * produtos.length)];

  const produtoRes = http.get(`${baseUrl}/products/${produto.id}`);

  check(produtoRes, {
    "GET /products/:id retorna 200": (res) => res.status === 200,
    "resposta corresponde ao ID solicitado": (res) =>
      res.json("id") === produto.id,
  });
  sleep(1);
  productGetDuration.add(produtoRes.timings.duration);
  productget_reqs.add(1);

  const produtoNovo = gerarProdutoNovo();

  const postRes = criarProduto(data, produtoNovo);

  check(postRes, {
    "POST /products retorna 201": (res) => res.status === 201,
    "produto criado tem o nome esperado": (res) =>
      res.json("name") === produtoNovo.name,
  });
  sleep(1);
  productPostDuration.add(postRes.timings.duration);
}
