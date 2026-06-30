/* ===================================================
   AUTH — login, session, and route guarding
   =================================================== */

const Auth = {
  loginAdmin(email, password) {
    return this._login(email, password, "ADMIN");
  },

  loginEmployee(email, password) {
    return this._login(email, password, "EMPLOYEE");
  },

  async _login(email, password, expectedRole) {
    if (CONFIG.AUTH_MODE === "jwt") {
      return this._loginJwt(email, password, expectedRole);
    }
    if (CONFIG.AUTH_MODE === "basic") {
      return this._loginBasic(email, password, expectedRole);
    }
    return this._loginLocal(email, password, expectedRole);
  },

  async _loginJwt(email, password, expectedRole) {
    let res;
    try {
      res = await fetch(CONFIG.BASE_URL + CONFIG.ENDPOINTS.authLogin, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
    } catch (e) {
      throw new Error("Could not reach the server. Is the backend running?");
    }
    if (!res.ok) throw new Error("Invalid email or password.");
    const data = await res.json();
    const role = (data.role || expectedRole || "").toUpperCase();
    this._persistSession(data.token, role, data.name || data.fullName || email, email, data.id);
    return data;
  },

  async _loginBasic(email, password, expectedRole) {
    const token = btoa(email + ":" + password);
    sessionStorage.setItem("token", token);
    sessionStorage.setItem("role", expectedRole);
    try {
      // probe a protected endpoint to confirm the credentials actually work
      await Api.get(CONFIG.ENDPOINTS.employees);
    } catch (e) {
      sessionStorage.clear();
      throw new Error("Invalid email or password.");
    }
    this._persistSession(token, expectedRole, email, email, null);
    return { role: expectedRole };
  },

  async _loginLocal(email, password, expectedRole) {
    // DEV-ONLY fallback used while AUTH_MODE === 'local'.
    // Admin checks against /users, Employee checks against /employees.
    const endpoint = expectedRole === "ADMIN" ? CONFIG.ENDPOINTS.users : CONFIG.ENDPOINTS.employees;
    let list;
    try {
      const data = await Api.get(endpoint);
      list = Api.asList(data);
    } catch (e) {
      throw new Error(
        "Could not load " + endpoint + " to verify login (" + e.message + ")"
      );
    }
    const match = list.find((u) => {
      const uEmail = (u.email || u.username || "").toLowerCase();
      return uEmail === email.toLowerCase() && String(u.password) === String(password);
    });
    if (!match) throw new Error("Invalid email or password.");
    const name = match.name || match.fullName || (match.firstName ? match.firstName + " " + (match.lastName || "") : email);
    this._persistSession("local-session", expectedRole, name.trim(), email, match.id);
    return match;
  },

  _persistSession(token, role, name, email, userId) {
    sessionStorage.setItem("token", token || "");
    sessionStorage.setItem("role", role);
    sessionStorage.setItem("userName", name || email);
    sessionStorage.setItem("userEmail", email);
    if (userId !== undefined && userId !== null) sessionStorage.setItem("userId", userId);
  },

  getRole() { return sessionStorage.getItem("role"); },
  getUserName() { return sessionStorage.getItem("userName") || ""; },
  getUserEmail() { return sessionStorage.getItem("userEmail") || ""; },
  getUserId() { return sessionStorage.getItem("userId") || null; },

  // Call at the top of every protected page.
  requireRole(role) {
    const current = sessionStorage.getItem("role");
    if (current !== role) {
      window.location.href = role === "ADMIN" ? "login-admin.html" : "login-employee.html";
    }
  },

  logout(redirectTo) {
    sessionStorage.clear();
    window.location.href = redirectTo || "index.html";
  }
};
