# Employee Evaluation System — Frontend

Plain HTML / CSS / JavaScript frontend for your Spring Boot + H2 + Swagger
backend. No build step, no framework — open the files in a browser (ideally
through a local static server, see below).

## 1. File structure

```
frontend/
├── index.html              landing page → choose Admin or Employee login
├── login-admin.html
├── login-employee.html
├── dashboard.html           admin dashboard (gradient stat cards)
├── departments.html         admin CRUD pages — one per entity
├── designations.html
├── users.html
├── employees.html           ← maps to your confirmed /api/v1/employees endpoints
├── evaluators.html
├── tasks.html
├── evaluations.html
├── employee-dashboard.html  employee-facing portal (their tasks + evaluations)
├── css/style.css
└── js/
    ├── config.js            ← EDIT THIS FIRST: base URL, endpoint paths, auth mode
    ├── api.js                generic fetch wrapper
    ├── auth.js               login / session / role guarding
    ├── layout.js             shared sidebar + topbar
    ├── crud.js               generic table+modal CRUD engine
    └── dashboard.js          stat-card counts
```

## 2. First thing to do: edit `js/config.js`

```js
const CONFIG = {
  BASE_URL: "http://localhost:8080/api/v1",
  AUTH_MODE: "local",   // 'jwt' | 'basic' | 'local' — see below
  ENDPOINTS: { ... }
};
```

- **BASE_URL** — wherever your Spring Boot app actually runs.
- **ENDPOINTS** — only `/employees` was confirmed from what you described.
  `departments`, `designations`, `users`, `evaluators`, `tasks`,
  `evaluations` are **guesses** based on your dashboard screenshot. Open
  Swagger UI (`http://localhost:8080/swagger-ui/index.html`) and fix any
  path that doesn't match your real `@RequestMapping`s.
- Each CRUD page (`departments.html`, `employees.html`, etc.) also has a
  `columns` / `fields` list near the bottom of the file — these are
  guessed field names too (`name`, `description`, `email`...). Match them
  to whatever your entity classes actually return in Swagger.

## 3. About login — you weren't sure if auth exists yet

You said you're not sure whether Spring Security/JWT is set up. So this
build defaults to **`AUTH_MODE: "local"`**, which means:

- Admin login calls `GET /api/v1/users`, looks for a record whose
  `email`/`username` and `password` match what was typed, and logs in as
  ADMIN if found.
- Employee login does the same thing against `GET /api/v1/employees`.

**This is a development-only stand-in** — it ships the whole table to the
browser and compares passwords in plain JavaScript. It's fine for getting
the UI working against H2 test data today, but **don't ship it like this**.

Once you add real authentication to the backend, just flip the mode:

- If you add a Spring Security **JWT** login endpoint (e.g. `POST
  /api/v1/auth/login` returning `{ "token": "...", "role": "ADMIN" }`),
  set `AUTH_MODE: "jwt"` and update `ENDPOINTS.authLogin` if the path
  differs. Every API call will then send `Authorization: Bearer <token>`
  automatically (see `js/api.js`).
- If you add HTTP **Basic auth**, set `AUTH_MODE: "basic"` — no backend
  endpoint changes needed, it just sends `Authorization: Basic <base64>`
  on every request.

## 4. CORS — the #1 thing that will block this

Since the frontend and backend run on different origins (e.g. frontend on
`http://localhost:5500`, backend on `http://localhost:8080`), your Spring
Boot app needs to explicitly allow that origin, or every request will fail
with a CORS error in the browser console. Add something like this to your
backend (a `@Configuration` class):

```java
@Configuration
public class CorsConfig {
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/api/**")
                        .allowedOrigins("http://localhost:5500") // your frontend's origin
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                        .allowedHeaders("*");
            }
        };
    }
}
```

Adjust `allowedOrigins` to wherever you actually serve this frontend from.

## 5. Running it

Don't just double-click the HTML files (some browsers restrict
`fetch()` from `file://` pages). Instead serve the folder locally, e.g.:

- VS Code → "Live Server" extension, right-click `index.html` → "Open with
  Live Server"
- or, with Python installed: `python -m http.server 5500` from inside the
  `frontend/` folder, then visit `http://localhost:5500`

Then make sure your Spring Boot app is running on the port set in
`BASE_URL` (default `8080`).

## 6. What's already wired up

- Two separate login pages (Admin / Employee), each redirecting to the
  right dashboard and guarding pages by role (`Auth.requireRole(...)`).
- Admin dashboard with 6 gradient stat cards (counts pulled live from each
  endpoint), matching your reference screenshot's layout and sidebar.
- Full CRUD (list, add, edit, delete) for Departments, Designations,
  Users, Employees, Evaluators, Tasks, and Evaluations — all using the
  same reusable `initCrudPage()` engine, so adding a field is just adding
  one line to a `fields` array.
- A simple Employee portal showing their own tasks and evaluations.
- Friendly error messages instead of silent failures (network errors,
  401s, validation errors from the backend, etc.)

## 7. Likely next edits for you

1. Fix `ENDPOINTS` and each page's `columns`/`fields` to match your real
   entities (check Swagger UI for exact field names).
2. Add the CORS config above to your backend.
3. Decide on real authentication and flip `AUTH_MODE` once it's ready.
