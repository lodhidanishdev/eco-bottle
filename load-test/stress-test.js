import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    // Warm up: Ramp up from 5 to 50 VUs over 1 minute
    { duration: '1m', target: 50 },
    // Sustained load: Stay at 50 VUs for 2 minutes
    { duration: '2m', target: 50 },
    // Spike test: Ramp up to 100 VUs over 1 minute
    { duration: '1m', target: 100 },
    // Cool down: Ramp down to 0
    { duration: '30s', target: 0 },
  ],
};

export default function () {
  // Test products endpoint
  const productsResponse = http.get('http://host.docker.internal:8000/api/products');
  check(productsResponse, {
    'products status is 200': (r) => r.status === 200,
    'products response has data': (r) => r.json().length > 0,
  });
  sleep(1);

  // Test newsletter subscription
  const newsletterPayload = JSON.stringify({
    email: `test${Math.random()}@example.com`,
  });
  const newsletterResponse = http.post(
    'http://host.docker.internal:8000/api/newsletter/subscribe',
    newsletterPayload,
    {
      headers: { 'Content-Type': 'application/json' },
    },
  );
  check(newsletterResponse, {
    'newsletter subscription status is 200': (r) => r.status === 200,
  });
  sleep(1);

  // Test authentication
  const loginPayload = JSON.stringify({
    email: 'test@example.com',
    password: 'testpassword',
  });
  const loginResponse = http.post(
    'http://host.docker.internal:8000/api/auth/login',
    loginPayload,
    {
      headers: { 'Content-Type': 'application/json' },
    }
  );
  check(loginResponse, {
    'login response status is 200': (r) => r.status === 200,
  });
  sleep(1);
}