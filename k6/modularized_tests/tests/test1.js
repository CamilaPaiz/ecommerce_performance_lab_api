import http from "k6/http";
import { check } from "k6";
import { Rate, Trend } from "k6/metrics";
import realizarLogin from "../helpers/requests/login.js";

const baseUrl = __ENV.BASE_URL || "http://localhost:3000";
const endpoint = __ENV.ENDPOINT || "products";

const paths = {
  products: "/products?limit=20",
  search: "/search/products?q=notebook&limit=20",
  orders: "/orders",
};

const endpointDuration = new Trend("endpoint_duration");
const endpointErrors = new Rate("endpoint_errors");

export const options = {
  scenarios: {
    shared_iter: {
      executor: "shared-iterations",
      vus: 10,
      iterations: 100,
    },
    per_vu_iterations: {
      executor: "per-vu-iterations",
      vus: 10,
      iterations: 10,
      startTime: "5s",
      gracefulStop: "10s",
    },
    constant_vus: {
      executor: "constant-vus",
      vus: 10,
      duration: "10s",
      startTime: "10s",
  },
  constant_arrival_rate: {
    executor: "constant-arrival-rate",
    rate: 10,
    timeUnit: "1s",
    duration: "10s",
    preAllocatedVUs: 10,
    maxVUs: 20,
  },
  ramping_vus: {
    executor: "ramping-vus",
    startVUs: 0,
    stages: [
      { duration: "5s", target: 10 },
      { duration: "10s", target: 10 },
      { duration: "5s", target: 0 },
    ],
  },
},
  thresholds: {
    endpoint_duration: ["avg<=400"],
    endpoint_errors: ["rate<=0.01"],
    http_req_failed: ["rate<=0.01"],
  },
};

export function setup() {
  let resLogin = realizarLogin("admin@ecommerce.local", "123456");
  return resLogin.json("token");
}

export default function (data) {
  const headers = { Authorization: `Bearer ${data}` };

  const response = http.get(`${baseUrl}${paths[endpoint]}`, {
    headers,
    tags: { endpoint },
  });

  check(response, {
    [`${endpoint} retorna 200`]: (res) => res.status === 200,
  });

  endpointDuration.add(response.timings.duration);
  endpointErrors.add(response.status >= 400);
}
