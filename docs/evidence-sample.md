# Stripe webhook evidence: Demo: healthy, Demo: accepts bad signatures
Generated 2026-12-24T17:38:30.916Z · 3 runs · 2 passed · 1 failed · 0 error

> Stripe was simulated on this machine. These results do not come from a real sandbox.

## Run 31 · PASSED · Negative · Card refused, insufficient funds
- Platform: Demo: healthy
- Receiver: http://localhost:4400/webhooks/healthy
- Started: 2026-12-24T17:35:13.225Z

| Check | Expected | Actual | Result |
|---|---|---|---|
| event_received | payment_intent.payment_failed × 1 | payment_intent.payment_failed × 1 | PASS |
| event_field | last_payment_error.decline_code = "insufficient_funds" | "insufficient_funds" | PASS |
| response_status | 2xx | 200 | PASS |
| response_time | ≤ 5000 ms | 1 ms | PASS |

Requests to Stripe:

1. `POST /v1/payment_intents` → 402

### Delivery 1: payment_intent.payment_failed, signature valid, attempt 1
Response (200, 1 ms):
```
{"received":true,"duplicate":false}
```
Request headers:
```
Content-Type: application/json; charset=utf-8
User-Agent: Stripe-Webhook-Studio/1.0
Stripe-Signature: t=1798133713,v1=3de5e5c3b50a5634ef3233df081907d506d19977e70bd76923d3f394e7b5c879
```

Payload of evt_sim307aaa65587e8e8ab5:
```json
{
  "id": "evt_sim307aaa65587e8e8ab5",
  "object": "event",
  "api_version": "2026-12-16.endive",
  "created": 1798133713,
  "type": "payment_intent.payment_failed",
  "livemode": false,
  "pending_webhooks": 1,
  "request": {
    "id": null,
    "idempotency_key": null
  },
  "data": {
    "object": {
      "id": "pi_sim9e94c58dbd7ffac29e",
      "object": "payment_intent",
      "amount": 4900,
      "amount_received": 0,
      "currency": "usd",
      "status": "requires_payment_method",
      "metadata": {
        "run_id": "studio-31-1798133713225"
      },
      "payment_method": "pm_sim67f022b8782d3bcfc3",
      "latest_charge": "ch_sim90241c08ffdc328337",
      "last_payment_error": {
        "type": "card_error",
        "code": "card_declined",
        "decline_code": "insufficient_funds",
        "message": "Your card has insufficient funds."
      },
      "client_secret": "***",
      "livemode": false
    }
  }
}
```

## Run 41 · PASSED · Reliability · Same event delivered twice
- Platform: Demo: healthy
- Receiver: http://localhost:4400/webhooks/healthy
- Started: 2026-12-24T17:35:17.058Z
- Known limit: A 2xx proves the receiver accepted both copies, not that it processed the event only once.

| Check | Expected | Actual | Result |
|---|---|---|---|
| event_received | invoice.paid × 1 | invoice.paid × 1 | PASS |
| response_status | 2xx | 200, 200 | PASS |
| response_time | ≤ 5000 ms | 1 ms | PASS |

### Delivery 1: invoice.paid, signature valid, attempt 1
Response (200, 1 ms):
```
{"received":true,"duplicate":false}
```
Request headers:
```
Content-Type: application/json; charset=utf-8
User-Agent: Stripe-Webhook-Studio/1.0
Stripe-Signature: t=1798133717,v1=24ac9e57c293b34b8ce95ac1831093a30a5c8e741413609ff332bd9bc4405f78
```

### Delivery 2: invoice.paid, signature valid, attempt 2
Response (200, 1 ms):
```
{"received":true,"duplicate":true}
```
Request headers:
```
Content-Type: application/json; charset=utf-8
User-Agent: Stripe-Webhook-Studio/1.0
Stripe-Signature: t=1798133717,v1=24ac9e57c293b34b8ce95ac1831093a30a5c8e741413609ff332bd9bc4405f78
```

Payload of evt_14fc0ae1bb86c9e30efc945f1:
```json
{
  "id": "evt_14fc0ae1bb86c9e30efc945f1",
  "object": "event",
  "api_version": "2026-12-16.endive",
  "created": 1798133717,
  "data": {
    "object": {
      "id": "in_14fc0ae1bb86c9e30efc945f",
      "object": "invoice",
      "amount_due": 4900,
      "amount_paid": 4900,
      "amount_remaining": 0,
      "attempt_count": 1,
      "attempted": true,
      "auto_advance": false,
      "billing_reason": "subscription_cycle",
      "collection_method": "charge_automatically",
      "created": 1798133717,
      "currency": "usd",
      "customer": "cus_14fc0ae1bb86c9e30efc945f",
      "livemode": false,
      "metadata": {},
      "parent": {
        "type": "subscription_details",
        "quote_details": null,
        "subscription_details": {
          "metadata": {},
          "subscription": "sub_14fc0ae1bb86c9e30efc945f"
        }
      },
      "period_start": 1795541717,
      "period_end": 1798133717,
      "status": "paid",
      "subtotal": 4900,
      "total": 4900,
      "lines": {
        "object": "list",
        "has_more": false,
        "url": "/v1/invoices/in_14fc0ae1bb86c9e30efc945f/lines",
        "data": [
          {
            "id": "il_14fc0ae1bb86c9e30efc945f",
            "object": "line_item",
            "amount": 4900,
            "subtotal": 4900,
            "currency": "usd",
            "description": "1 × Monthly plan",
            "quantity": 1,
            "period": {
              "start": 1798133717,
              "end": 1800725717
            }
          }
        ]
      }
    }
  },
  "livemode": false,
  "pending_webhooks": 1,
  "request": {
    "id": null,
    "idempotency_key": null
  },
  "type": "invoice.paid"
}
```

## Run 57 · FAILED · Security · Forged signature
- Platform: Demo: accepts bad signatures
- Receiver: http://localhost:4400/webhooks/lax_signature
- Started: 2026-12-24T17:36:33.275Z

| Check | Expected | Actual | Result |
|---|---|---|---|
| event_received | payment_intent.succeeded × 1 | payment_intent.succeeded × 1 | PASS |
| response_status | 4xx | 200 | FAIL |
| response_time | ≤ 5000 ms | 1 ms | PASS |

### Delivery 1: payment_intent.succeeded, signature invalid, attempt 1
Response (200, 1 ms):
```
{"received":true,"verified":false}
```
Request headers:
```
Content-Type: application/json; charset=utf-8
User-Agent: Stripe-Webhook-Studio/1.0
Stripe-Signature: t=1798133793,v1=738af568b1cfd865ab5be1a7a62592097ca7a7efb0ce5351292eda0b80cd07e6
```

Payload of evt_8c8b017a17bbae73740b656f1:
```json
{
  "id": "evt_8c8b017a17bbae73740b656f1",
  "object": "event",
  "api_version": "2026-12-16.endive",
  "created": 1798133793,
  "data": {
    "object": {
      "id": "pi_8c8b017a17bbae73740b656f",
      "object": "payment_intent",
      "amount": 4900,
      "amount_capturable": 0,
      "amount_received": 4900,
      "capture_method": "automatic",
      "confirmation_method": "automatic",
      "created": 1798133793,
      "currency": "usd",
      "customer": null,
      "description": "Stripe Webhook Studio sample",
      "last_payment_error": null,
      "latest_charge": "ch_8c8b017a17bbae73740b656f",
      "livemode": false,
      "metadata": {},
      "payment_method": "pm_8c8b017a17bbae73740b656f",
      "payment_method_types": [
        "card"
      ],
      "status": "succeeded"
    }
  },
  "livemode": false,
  "pending_webhooks": 1,
  "request": {
    "id": null,
    "idempotency_key": null
  },
  "type": "payment_intent.succeeded"
}
```
