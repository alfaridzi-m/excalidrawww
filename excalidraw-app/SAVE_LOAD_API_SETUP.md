# Save/Load API setup (e.g. mockapi.io)

The app’s **Save** and **Load** buttons call a REST API. You can keep the default (proxy to your own backend) or point to **mockapi.io** (or any compatible API).

---

## Option A: Use mockapi.io

### 1. Create a mockapi.io project and resource

1. Sign up at [mockapi.io](https://mockapi.io).
2. Create a **project** (you get a project ID in the URL).
3. Add a **resource** named **`objects`** (the app uses paths `/objects` and `/objects/:id`).
4. **Define the resource schema** so it matches what the app sends and the list can show a name. Use the schema below.

#### Resource schema (Define Resource schema)

Define these fields so mockapi.io accepts our POST body and generates valid mock data. You can omit Faker/expressions for `elements` and `appState` (or use empty default) since real data comes from the app.

| Field      | Type   | Notes |
|-----------|--------|--------|
| `type`    | string | e.g. `"excalidraw"` |
| `version` | number | e.g. `2` |
| `source`  | string | optional |
| `elements` | array | **Required.** Array of Excalidraw elements. In schema UI: type **array** (or **object** if array isn’t available). For “generate mock data” you can use `[]` or leave default. |
| `appState` | object | **Required.** Excalidraw app state. In schema UI: type **object**. For mock data you can use `{}`. |
| `name`    | string | Optional. Shown in the Load dialog list. You can use a Faker like `lorem.words(2)` for mock items, or leave empty; real saves don’t send this unless you add it in the app. |

- **id** and **createdAt** are usually added by mockapi.io automatically; keep them.
- If the UI asks for “default” or “example” for `elements` / `appState`, use `[]` and `{}`.
- If you can’t set type “array” or “object”, try “string” and store JSON stringified; the app would then need a small change to parse them (we don’t do that by default).

### 2. Get your base URL

It will look like:

```text
https://<PROJECT_ID>.mockapi.io/api/v1
```

The app will call:

- `GET  /objects`       → list
- `POST /objects`       → create (body = drawing JSON)
- `GET  /objects/:id`   → get one

So your **base URL** is everything before `/objects`, e.g.:

```text
https://<PROJECT_ID>.mockapi.io/api/v1
```

### 3. CORS

mockapi.io usually allows browser requests. If you get CORS errors, check their dashboard for CORS/origin settings and allow your app origin (e.g. `https://excalidrawww.vercel.app`).

### 4. Point the app to mockapi.io

Set the env variable to your **base URL** (everything before `/objects`, no trailing slash). The app will call `base/objects` and `base/objects/:id`.

**Example** — if your list endpoint is `https://698d7519b79d1c928ed55f7d.mockapi.io/objects`, set:

```env
VITE_APP_SAVE_LOAD_API_BASE=https://698d7519b79d1c928ed55f7d.mockapi.io
```

**Local:** add the line above to `.env` or `.env.local` in the repo root (or in `excalidraw-app/`).

**Vercel (production):**  
Project → Settings → Environment Variables → Add:

- Name: `VITE_APP_SAVE_LOAD_API_BASE`
- Value: `https://698d7519b79d1c928ed55f7d.mockapi.io`

Then rebuild/redeploy. The app will use this URL directly (no proxy).

---

## Option B: Keep current backend (proxy)

If you don’t set `VITE_APP_SAVE_LOAD_API_BASE`, the app uses:

- **Base URL:** `/api/backend`
- **Production:** Vercel rewrites `/api/backend/*` → your backend (e.g. endpointwxcel.vercel.app).
- **Dev:** Vite proxy in `vite.config.mts` forwards `/api/backend` to that backend.

No env var needed; CORS is avoided by same-origin + server-side proxy.

---

## API contract the app expects

- **POST /objects**  
  Body: JSON with at least `elements` and `appState` (Excalidraw format).  
  Response: any; 2xx = success.

- **GET /objects**  
  Response: **array** of items, or `{ items: [...] }` or `{ data: [...] }`.  
  Each item: `id` (required), optional `name`/`title`, optional `createdAt`/`updatedAt`.

- **GET /objects/:id**  
  Response: object with **`elements`** and **`appState`**, or wrapped in **`data`** (e.g. `{ data: { elements, appState } }`).

mockapi.io’s default POST/GET behavior matches this.
