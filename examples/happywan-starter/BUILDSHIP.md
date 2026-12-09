# BuildShip submit and poll workflows

Use two [BuildShip workflows](https://docs.buildship.com/workflows) with the same [Script Node](https://docs.buildship.com/creating-nodes) implementation from [happywan-node.js](happywan-node.js). Each workflow has Inputs → Script Node → Outputs. You can test both in the editor before adding a trigger.

| Setting | HappyWan Submit | HappyWan Poll |
| --- | --- | --- |
| Workflow Inputs | `prompt` (required string), `duration` (number, default 5), `resolution` (string, default `720p`), `audio` (boolean, default true) | `requestId` (required string) |
| Script param `action` | Literal `submit` | Literal `poll` |
| Script param `input` | Object with the four workflow inputs | Omit |
| Script param `requestId` | Omit | Map workflow input `requestId` |
| Script param `mock` | Literal boolean `true` | Literal boolean `true` |
| Script param `apiKey` | Omit in mock mode | Omit in mock mode |
| Workflow Outputs | Last Node Output | Last Node Output |

Paste the entire script in each node's Logic tab. Configure the parameters in the Params tab, then wire them on the canvas. For the submit input object, use the expression editor to insert each workflow input from the context menu. The output is a JSON envelope with `statusCode` and `body`. If using a REST trigger, clients can read that envelope. The envelope's status is a field in the JSON.

## Editor test without credentials

1. Run Submit with `{"prompt":"A greenhouse at sunrise","duration":5,"resolution":"720p","audio":true}`. Expect `statusCode: 202`, `body.request_id: "mock-happywan-preview"`, and `body.status: "queued"`.
2. Run Poll with `{"requestId":"mock-happywan-preview"}`. Expect `statusCode: 200`, `body.status: "completed"`, `body.outputs: []`, and `body.mock: true`. A mock job purposely has no video.
3. Try a blank prompt and a poll ID containing a slash. Expect `statusCode: 400` for each.

## Live configuration

In an approved environment, create `MUAPI_API_KEY` in BuildShip Secret Manager. Mark the node's `apiKey` parameter sensitive, map the secret through the context menu and set `mock` to the literal boolean `false` on both nodes. Keep `action`, `mock`, and `apiKey` as editor-only settings.

If using API triggers, use an [authenticated trigger](https://docs.buildship.com/triggers) or a private caller and authorize request IDs for that caller. Map submit body fields to submit inputs and the poll query or body ID to `requestId`. Return the request ID to the caller and check it at intervals of at least five seconds while the status is active. Stop on a terminal status, handle errors in the envelope, and cap polling attempts. A completed job returns its video URLs. Keep POST submit retries disabled to avoid a possible duplicate charge.
