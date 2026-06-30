/* ===================================================
   API — thin wrapper around fetch()
   =================================================== */

const Api = {
  async request(method, path, body) {
    const headers = { "Content-Type": "application/json" };
    const token = sessionStorage.getItem("token");

    if (CONFIG.AUTH_MODE === "jwt" && token) {
      headers["Authorization"] = "Bearer " + token;
    }
    if (CONFIG.AUTH_MODE === "basic" && token) {
      headers["Authorization"] = "Basic " + token;
    }

    let res;
    try {
      res = await fetch(CONFIG.BASE_URL + path, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined
      });
    } catch (networkErr) {
      throw new Error(
        "Could not reach the server at " + CONFIG.BASE_URL +
        ". Is the Spring Boot app running, and is CORS enabled for this origin?"
      );
    }

    if (res.status === 401 || res.status === 403) {
      if (CONFIG.AUTH_MODE !== "local") {
        Auth.logout();
      }
      throw new Error("You're not authorized to do that. Please log in again.");
    }

    if (!res.ok) {
      let detail = "";
      try { detail = await res.text(); } catch (e) {}
      throw new Error("Request failed (" + res.status + "). " + (detail || res.statusText));
    }

    if (res.status === 204) return null;

    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      return res.json();
    }
    return res.text();
  },

  get(path) { return this.request("GET", path); },
  post(path, body) { return this.request("POST", path, body); },
  put(path, body) { return this.request("PUT", path, body); },
  del(path) { return this.request("DELETE", path); },

  // Spring's pageable responses wrap data in `.content`; plain @GetMapping
  // endpoints usually return a raw array. This normalizes both.
  asList(data) {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.content)) return data.content;
    return [];
  }
};
