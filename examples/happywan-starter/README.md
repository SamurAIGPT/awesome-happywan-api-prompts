# HappyWan text-to-video starter

This example uses the standard [HappyWan text-to-video model](https://muapi.ai/playground/happywan-text-to-video). A submit call returns a request ID immediately. Each poll makes one status request, and a completed job returns an HTTPS video URL in `outputs`.

## Local review

Use Node.js 22. From this directory, run `npm test` and then `npm start`. Open [the local starter](http://127.0.0.1:3000) and submit the prefilled prompt. The default mock flow returns a queued fixture followed by a completed fixture. It requires zero credentials and makes zero MuAPI requests.

The tests replace MuAPI with local fixtures. They cover the authenticated request shape, all documented job states, validation, invalid upstream responses, and the starter access token.

## Vercel project

The starter uses [Vercel's Node.js function convention](https://vercel.com/docs/functions/runtimes/node-js) and serves static files from `public/`. Set the project root directory to `examples/happywan-starter` with the framework preset set to Other. Automatic Git deployments are disabled in the included configuration.

The same endpoint accepts `POST /api/happywan` with JSON fields `prompt`, `duration`, `resolution`, and `audio`, and `GET /api/happywan?request_id=…` for one poll. The app waits five seconds between checks, pauses after five minutes, and lets the operator resume with the same ID.

Only use live mode in an approved environment. Set `HAPPYWAN_MODE=live`, `MUAPI_API_KEY`, and a random `HAPPYWAN_ACCESS_TOKEN` of at least 24 characters as server environment variables. Enter the access token in the app or use it as a bearer token on both routes. The MuAPI key stays on the server. The shared access token is for a private demo. A multi-user app needs per-user authorization for job IDs and application-level limits on submits.

## BuildShip workflow

Follow [the BuildShip setup and test instructions](BUILDSHIP.md) to use the same submit and poll logic in two workflows. Each run makes at most one upstream request.

## API contract

The [MuAPI API reference](https://muapi.ai/docs/api-reference) documents the `x-api-key` header and the async REST flow. This example sends `POST https://api.muapi.ai/api/v1/happywan-text-to-video` and polls `GET https://api.muapi.ai/api/v1/predictions/{request_id}/result`. MuAPI uses `queued`, `pending`, and `processing` for active jobs and `completed`, `failed`, or `cancelled` for terminal jobs.

The example constrains duration to an explicit 2–45 seconds. The model also accepts an automatic duration, which this demo omits so operators can control billed length. Live submits can incur usage charges. A network failure or timeout can leave acceptance uncertain. Investigate before resubmitting. Poll retries use the existing request ID.

See the [HappyWan product page](https://muapi.ai/happywan) for other modes and the [official HappyWan repository](https://github.com/Anil-matcha/HappyWan-API) for Python and cURL examples.
