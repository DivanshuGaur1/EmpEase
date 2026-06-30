/* ===================================================
   CONFIG — edit this file to match YOUR backend
   ===================================================

   1. BASE_URL  -> where your Spring Boot app runs.
   2. ENDPOINTS -> path for each resource. These are GUESSES based on
      your dashboard layout (Departments, Designations, Users, Employees,
      Evaluators, Tasks). Only /employees was confirmed in your message.
      Open Swagger UI (usually http://localhost:8080/swagger-ui/index.html)
      and update any path below that doesn't match.
   3. AUTH_MODE -> how login should work. Pick based on what your backend
      actually has:
        'jwt'   -> you have a Spring Security login endpoint that returns
                   a JSON Web Token, e.g. { "token": "...", "role": "ADMIN" }
        'basic' -> you have Spring Security with HTTP Basic auth enabled
        'local' -> you do NOT have an auth endpoint yet. The login form
                   will check the email/password directly against the
                   Users (admin) or Employees (employee) table by calling
                   the existing GET endpoints. This is for DEVELOPMENT
                   ONLY — it sends the whole table to the browser and
                   compares passwords in plain JavaScript. Replace with
                   'jwt' as soon as you add Spring Security.
*/

const CONFIG = {
  BASE_URL: "http://localhost:8080/api/v1",

  AUTH_MODE: "local", // 'jwt' | 'basic' | 'local'

  ENDPOINTS: {
    authLogin: "/auth/login",   // used only when AUTH_MODE === 'jwt'
    departments: "/departments",
    designations: "/designations",
    users: "/users",
    employees: "/employees",
    evaluators: "/evaluators",
    tasks: "/tasks",
    evaluations: "/evaluations"
  }
};
