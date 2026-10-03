import axios from "axios";
import { useState } from "react";
import "./ApiTester.css";
import Login from "./components/Login.jsx";
import SignUp from "./components/SignUp.jsx";

const exampleRequests = [
  {
    label: "Get a post",
    method: "GET",
    url: "https://jsonplaceholder.typicode.com/posts/1",
  },
  {
    label: "Create a post",
    method: "POST",
    url: "https://jsonplaceholder.typicode.com/posts",
  },
];

function createPair(key = "", value = "") {
  return { id: `${Date.now()}-${Math.random()}`, key, value, enabled: true };
}

function PairEditor({ title, items, setItems }) {
  function updateItem(id, property, value) {
    setItems((current) => current.map((item) =>
      item.id === id ? { ...item, [property]: value } : item,
    ));
  }

  return (
    <section className="pair-editor" aria-label={title}>
      <div className="pair-heading">
        <span>{title}</span>
        <button className="text-action" type="button" onClick={() => setItems((current) => [...current, createPair()])}>
          + Add row
        </button>
      </div>
      <div className="pair-table" role="table" aria-label={title}>
        <div className="pair-row pair-row-head" role="row">
          <span aria-hidden="true"></span>
          <span role="columnheader">Key</span>
          <span role="columnheader">Value</span>
          <span aria-hidden="true"></span>
        </div>
        {items.map((item, index) => (
          <div className="pair-row" role="row" key={item.id}>
            <input
              type="checkbox"
              checked={item.enabled}
              onChange={(event) => updateItem(item.id, "enabled", event.target.checked)}
              aria-label={`Enable ${title.toLowerCase()} row ${index + 1}`}
            />
            <input
              value={item.key}
              onChange={(event) => updateItem(item.id, "key", event.target.value)}
              placeholder="Key"
              aria-label={`${title} key ${index + 1}`}
            />
            <input
              value={item.value}
              onChange={(event) => updateItem(item.id, "value", event.target.value)}
              placeholder="Value"
              aria-label={`${title} value ${index + 1}`}
            />
            <button
              className="remove-row"
              type="button"
              onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))}
              aria-label={`Remove ${title.toLowerCase()} row ${index + 1}`}
              title="Remove row"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

function formatResponse(data) {
  if (typeof data === "string") {
    try {
      return JSON.stringify(JSON.parse(data), null, 2);
    } catch {
      return data;
    }
  }

  return JSON.stringify(data, null, 2) ?? "null";
}

function readUserDetails() {
  try {
    const user = JSON.parse(localStorage.getItem("apiTesterUser") || "null");
    return user && typeof user === "object" ? user : {};
  } catch {
    return {};
  }
}

function UserDashboard({ user, onLogout, onSwitchAccount }) {
  const name = typeof user.name === "string" && user.name.trim() ? user.name.trim() : "API Tester User";
  const email = typeof user.email === "string" && user.email.trim() ? user.email.trim() : "user@example.com";

  return (
    <section className="user-dashboard" aria-labelledby="dashboard-title">
      <div className="dashboard-heading-row">
        <div>
          <div className="workspace-breadcrumb"><span>My Workspace</span><span aria-hidden="true">/</span><span>Account</span></div>
          <h1 id="dashboard-title">Account dashboard</h1>
          <p>Manage your profile and workspace details.</p>
        </div>
        <div className="dashboard-actions">
          <button className="dashboard-switch" type="button" onClick={onSwitchAccount}>Switch account</button>
          <button className="dashboard-logout" type="button" onClick={onLogout}>
            <span aria-hidden="true">↪</span> Log out
          </button>
        </div>
      </div>

      <section className="dashboard-profile" aria-label="User profile summary">
        <div className="dashboard-avatar" aria-hidden="true">{name.charAt(0).toUpperCase()}</div>
        <div className="dashboard-profile-copy">
          <h2>{name}</h2>
          <p>{email}</p>
        </div>
        <span className="dashboard-profile-tag">Local profile</span>
      </section>

      <section className="dashboard-details" aria-labelledby="profile-details-title">
        <div className="dashboard-section-heading">
          <div>
            <h2 id="profile-details-title">User details</h2>
            <p>Information associated with this API Tester profile.</p>
          </div>
        </div>
        <dl className="dashboard-detail-list">
          <div><dt>Full name</dt><dd>{name}</dd></div>
          <div><dt>Email address</dt><dd>{email}</dd></div>
          <div><dt>Workspace</dt><dd>My Workspace</dd></div>
          <div><dt>Profile type</dt><dd>Local demo profile</dd></div>
        </dl>
      </section>
    </section>
  );
}

export default function ApiTester() {
  const [activeView, setActiveView] = useState("workspace");
  const [method, setMethod] = useState("GET");
  const [url, setUrl] = useState("https://jsonplaceholder.typicode.com/posts/1");
  const [requestTab, setRequestTab] = useState("Params");
  const [responseTab, setResponseTab] = useState("Body");
  const [params, setParams] = useState([createPair()]);
  const [headers, setHeaders] = useState([createPair("Accept", "application/json")]);
  const [authType, setAuthType] = useState("none");
  const [token, setToken] = useState("");
  const [bodyType, setBodyType] = useState("json");
  const [body, setBody] = useState(`{
  "title": "Hello from API Tester",
  "body": "A sample request body",
  "userId": 1
}`);
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  async function sendRequest(event) {
    event.preventDefault();
    const startedAt = performance.now();
    setLoading(true);
    setResponse(null);

    try {
      const requestUrl = new URL(url.trim());
      params
        .filter((item) => item.enabled && item.key.trim())
        .forEach((item) => requestUrl.searchParams.set(item.key.trim(), item.value));

      const requestHeaders = Object.fromEntries(
        headers
          .filter((item) => item.enabled && item.key.trim())
          .map((item) => [item.key.trim(), item.value]),
      );

      if (authType === "bearer" && token.trim()) {
        requestHeaders.Authorization = `Bearer ${token.trim()}`;
      }

      let requestBody;
      if (bodyType !== "none" && body.trim() && !["GET", "HEAD"].includes(method)) {
        requestBody = bodyType === "json" ? JSON.parse(body) : body;
        if (bodyType === "json" && !Object.keys(requestHeaders).some((key) => key.toLowerCase() === "content-type")) {
          requestHeaders["Content-Type"] = "application/json";
        }
      }

      const result = await axios({
        method,
        url: requestUrl.toString(),
        headers: requestHeaders,
        data: requestBody,
        validateStatus: () => true,
      });
      const responseText = formatResponse(result.data);

      setResponse({
        status: result.status,
        statusText: result.statusText,
        duration: Math.round(performance.now() - startedAt),
        size: new Blob([responseText]).size,
        body: responseText,
        headers: result.headers.toJSON(),
      });
    } catch (error) {
      const serverResponse = error.response;
      const responseText = serverResponse
        ? formatResponse(serverResponse.data)
        : error instanceof SyntaxError
          ? `Invalid JSON request body: ${error.message}`
          : error.message;

      setResponse({
        status: serverResponse?.status ?? null,
        statusText: serverResponse?.statusText ?? "Request failed",
        duration: Math.round(performance.now() - startedAt),
        size: new Blob([responseText]).size,
        body: responseText,
        headers: serverResponse?.headers?.toJSON?.() ?? {},
      });
    } finally {
      setLoading(false);
    }
  }

  function loadExample(example) {
    setMethod(example.method);
    setUrl(example.url);
    setResponse(null);
  }

  const responseBody = responseTab === "Headers" && response
    ? JSON.stringify(response.headers, null, 2)
    : response?.body;
  const userDetails = readUserDetails();
  const avatarInitial = typeof userDetails.name === "string" && userDetails.name.trim()
    ? userDetails.name.trim().charAt(0).toUpperCase()
    : "U";

  function saveUserProfile(user) {
    localStorage.setItem("apiTesterUser", JSON.stringify(user));
    setActiveView("dashboard");
  }

  return (
    <main className="postman-app">
      <header className="app-topbar">
        <a className="app-brand" href="#workspace" aria-label="API Tester workspace">
          <span className="brand-symbol" aria-hidden="true">A</span>
          <span>API Tester</span>
        </a>
        <div className="topbar-divider" />
        <button className="workspace-picker" type="button">
          <span className="workspace-dot" /> My Workspace <span aria-hidden="true">⌄</span>
        </button>
        <span className="topbar-spacer" />
        <span className="connection-label"><span /> Local workspace</span>
        <button
          className="avatar-button"
          type="button"
          aria-label="Open account dashboard"
          aria-current={activeView === "dashboard" ? "page" : undefined}
          onClick={() => setActiveView("dashboard")}
        >
          {avatarInitial}
        </button>
      </header>

      <div className="app-layout">
        {activeView === "dashboard" ? (
          <UserDashboard
            user={userDetails}
            onLogout={() => setActiveView("workspace")}
            onSwitchAccount={() => setActiveView("login")}
          />
        ) : activeView === "login" ? (
          <Login
            onLogin={saveUserProfile}
            onCreateAccount={() => setActiveView("signup")}
          />
        ) : activeView === "signup" ? (
          <SignUp
            onComplete={saveUserProfile}
            onLogin={() => setActiveView("login")}
          />
        ) : (
          <>
        <aside className="workspace-sidebar" aria-label="Workspace navigation">
          <div className="sidebar-section-heading">WORKSPACE</div>
          <button className="sidebar-link sidebar-link-active" type="button">
            <span className="sidebar-icon" aria-hidden="true">▤</span> Collections
          </button>
          <button className="sidebar-link" type="button">
            <span className="sidebar-icon" aria-hidden="true">◷</span> History
          </button>
          <div className="sidebar-divider" />
          <div className="collection-heading">
            <span>COLLECTIONS</span>
            <button type="button" title="New collection" aria-label="New collection">+</button>
          </div>
          <button className="collection-item collection-item-active" type="button">
            <span className="collection-caret" aria-hidden="true">⌄</span>
            <span className="collection-glyph" aria-hidden="true">▱</span>
            My requests
          </button>
          <div className="example-list">
            {exampleRequests.map((example) => (
              <button className="example-request" type="button" key={example.label} onClick={() => loadExample(example)}>
                <span className={`method-dot method-${example.method.toLowerCase()}`}>{example.method}</span>
                <span>{example.label}</span>
              </button>
            ))}
          </div>
          <div className="sidebar-note">
            <span className="note-icon" aria-hidden="true">i</span>
            Requests run from your browser. Some APIs may require CORS support.
          </div>
        </aside>

        <section className="request-workspace" aria-label="API request workspace">
          <div className="workspace-breadcrumb">
            <span>My Workspace</span><span aria-hidden="true">/</span><span>My requests</span>
            <span className="breadcrumb-spacer" />
            <button className="save-request" type="button" title="Save request (coming soon)">Save</button>
          </div>

          <div className="request-title-row">
            <span className="request-title-icon" aria-hidden="true">↗</span>
            <h1>Untitled Request</h1>
            <span className="unsaved-indicator" title="Unsaved request" />
          </div>

          <form onSubmit={sendRequest} className="request-composer">
            <div className="url-bar">
              <label className="sr-only" htmlFor="request-method">HTTP method</label>
              <select id="request-method" className={`method-select method-${method.toLowerCase()}`} value={method} onChange={(event) => setMethod(event.target.value)}>
                {["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"].map((item) => (
                  <option value={item} key={item}>{item}</option>
                ))}
              </select>
              <span className="url-divider" />
              <label className="sr-only" htmlFor="request-url">Request URL</label>
              <input
                id="request-url"
                className="url-input"
                type="url"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="Enter request URL"
                required
              />
              <button className="send-button" type="submit" disabled={loading}>
                {loading ? "Sending…" : "Send"}
                <span aria-hidden="true">⌄</span>
              </button>
            </div>

            <div className="request-tabs" role="tablist" aria-label="Request settings">
              {["Params", "Authorization", "Headers", "Body"].map((tab) => (
                <button
                  className={`request-tab ${requestTab === tab ? "request-tab-active" : ""}`}
                  type="button"
                  role="tab"
                  aria-selected={requestTab === tab}
                  key={tab}
                  onClick={() => setRequestTab(tab)}
                >
                  {tab}
                  {tab === "Headers" && headers.filter((item) => item.enabled && item.key).length > 0 && (
                    <span className="tab-count">{headers.filter((item) => item.enabled && item.key).length}</span>
                  )}
                </button>
              ))}
            </div>

            <div className="request-editor" role="tabpanel">
              {requestTab === "Params" && <PairEditor title="Query params" items={params} setItems={setParams} />}

              {requestTab === "Headers" && <PairEditor title="Request headers" items={headers} setItems={setHeaders} />}

              {requestTab === "Authorization" && (
                <div className="auth-editor">
                  <label className="auth-type-field" htmlFor="auth-type">
                    <span>Auth type</span>
                    <select id="auth-type" value={authType} onChange={(event) => setAuthType(event.target.value)}>
                      <option value="none">No Auth</option>
                      <option value="bearer">Bearer Token</option>
                    </select>
                  </label>
                  {authType === "bearer" && (
                    <label className="auth-token-field" htmlFor="bearer-token">
                      <span>Token</span>
                      <input id="bearer-token" type="password" value={token} onChange={(event) => setToken(event.target.value)} placeholder="Enter bearer token" autoComplete="off" />
                    </label>
                  )}
                  <p>Authorization is sent in the request&apos;s <code>Authorization</code> header.</p>
                </div>
              )}

              {requestTab === "Body" && (
                <div className="body-editor">
                  <div className="body-toolbar">
                    <label htmlFor="body-type">Body type</label>
                    <select id="body-type" value={bodyType} onChange={(event) => setBodyType(event.target.value)}>
                      <option value="none">none</option>
                      <option value="json">JSON</option>
                      <option value="text">Text</option>
                    </select>
                    {bodyType === "json" && <span className="body-format-label">JSON</span>}
                  </div>
                  {bodyType === "none" ? (
                    <div className="body-none">This request does not have a body.</div>
                  ) : (
                    <label className="sr-only" htmlFor="request-body">Request body</label>
                  )}
                  {bodyType !== "none" && (
                    <textarea id="request-body" className="body-textarea" value={body} onChange={(event) => setBody(event.target.value)} spellCheck="false" />
                  )}
                </div>
              )}
            </div>
          </form>

          <section className="response-workspace" aria-label="Response">
            <div className="response-heading">
              <h2>Response</h2>
              {response && (
                <div className="response-metrics" aria-live="polite">
                  <span className={`response-status ${response.status >= 200 && response.status < 400 ? "status-success" : "status-error"}`}>
                    {response.status ? `${response.status} ${response.statusText}` : response.statusText}
                  </span>
                  <span>{response.duration} ms</span>
                  <span>{response.size > 1024 ? `${(response.size / 1024).toFixed(1)} KB` : `${response.size} B`}</span>
                </div>
              )}
            </div>
            <div className="response-toolbar">
              <div className="response-tabs" role="tablist" aria-label="Response view">
                {["Body", "Headers"].map((tab) => (
                  <button
                    className={`response-tab ${responseTab === tab ? "response-tab-active" : ""}`}
                    type="button"
                    role="tab"
                    aria-selected={responseTab === tab}
                    key={tab}
                    onClick={() => setResponseTab(tab)}
                  >
                    {tab}
                    {tab === "Headers" && response && <span className="tab-count">{Object.keys(response.headers).length}</span>}
                  </button>
                ))}
              </div>
              {response && <span className="response-view-label">{responseTab === "Body" ? "Pretty · JSON" : "Response headers"}</span>}
            </div>
            <div className={`response-content ${response ? "has-response" : ""}`}>
              {response ? (
                <pre>{responseBody}</pre>
              ) : (
                <div className="response-empty">
                  <span className="response-empty-icon" aria-hidden="true">↙</span>
                  <strong>{loading ? "Waiting for response…" : "Send a request to see the response"}</strong>
                  <span>Response data and timing will appear here.</span>
                </div>
              )}
            </div>
          </section>
        </section>
          </>
        )}
      </div>
    </main>
  );
}