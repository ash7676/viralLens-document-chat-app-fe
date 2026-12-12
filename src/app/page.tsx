"use client";

import type { FormEvent, KeyboardEvent, ReactNode } from "react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ApiError, apiFetch } from "@/lib/api";

interface User {
  id: string;
  email: string;
}

interface LibraryDocument {
  id: string;
  title: string;
  status: string;
}

interface UploadedDocument {
  id: string;
  title: string;
  versions: Array<{ status: string }>;
}

interface DocumentStatusResponse {
  id: string;
  status: string;
}

interface Citation {
  chunkId: string;
  pageNumber: number | null;
}

interface AnswerResponse {
  documentId: string;
  question: string;
  answer: string;
  citations: Citation[];
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  isError?: boolean;
}

type IconName = "sparkle" | "file" | "upload" | "plus" | "send" | "logout";

const suggestedQuestions = [
  "Give me a concise summary",
  "What are the key takeaways?",
  "Find important dates or numbers",
];

const libraryStorageKey = (userId: string) => `virallens-library:${userId}`;

const isLibraryDocument = (value: unknown): value is LibraryDocument => {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  return (
    "id" in value &&
    typeof value.id === "string" &&
    "title" in value &&
    typeof value.title === "string" &&
    "status" in value &&
    typeof value.status === "string"
  );
};

const readLibrary = (userId: string): LibraryDocument[] => {
  const saved = window.localStorage.getItem(libraryStorageKey(userId));
  if (!saved) {
    return [];
  }

  const parsed: unknown = JSON.parse(saved);
  if (!Array.isArray(parsed)) {
    throw new Error("Saved document history is not valid.");
  }

  return parsed.filter(isLibraryDocument);
};

function Icon({
  name,
  size = 18,
}: {
  name: IconName;
  size?: number;
}) {
  const paths: Record<IconName, ReactNode> = {
    sparkle: (
      <>
        <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
        <path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z" />
      </>
    ),
    file: (
      <>
        <path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10Z" />
        <path d="M13 3v7h7M8 14h8M8 18h6" />
      </>
    ),
    upload: (
      <>
        <path d="M12 16V4m0 0L8 8m4-4 4 4" />
        <path d="M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
      </>
    ),
    plus: <path d="M12 5v14m-7-7h14" />,
    send: (
      <>
        <path d="m22 2-7 20-4-9-9-4Z" />
        <path d="M22 2 11 13" />
      </>
    ),
    logout: (
      <>
        <path d="M10 17l5-5-5-5m5 5H3" />
        <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function AuthScreen({
  onAuthenticated,
  initialError,
}: {
  onAuthenticated: (user: User) => void;
  initialError: string;
}) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const user = await apiFetch<User>(
        `/auth/${mode === "signup" ? "signup" : "signin"}`,
        {
          method: "POST",
          body: JSON.stringify({ email, password }),
        },
      );
      onAuthenticated(user);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to authenticate. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-story">
        <Link className="brand brand-light" href="/" aria-label="ViralLens home">
          <span className="brand-mark">
            <Icon name="sparkle" size={20} />
          </span>
          <span>virallens</span>
        </Link>
        <div className="story-copy">
          <p className="eyebrow eyebrow-light">YOUR KNOWLEDGE, IN FOCUS</p>
          <h1>
            Every document
            <br />
            has a <span>story.</span>
          </h1>
          <p className="story-description">
            Bring your PDFs into focus. Ask better questions, find the details
            that matter, and see exactly where every answer came from.
          </p>
          <div className="story-note">
            <span className="story-note-icon">
              <Icon name="file" size={17} />
            </span>
            <span>Private documents. Grounded answers. Clear sources.</span>
          </div>
        </div>
        <div className="story-footer">
          <span className="story-orbit story-orbit-one" />
          <span className="story-orbit story-orbit-two" />
          <span className="story-orbit story-orbit-three" />
          <span className="story-glow" />
        </div>
        <p className="auth-copyright">VIRALLENS DOCUMENT INTELLIGENCE</p>
      </section>

      <section className="auth-form-side">
        <div className="auth-mobile-brand">
          <Link className="brand" href="/" aria-label="ViralLens home">
            <span className="brand-mark">
              <Icon name="sparkle" size={20} />
            </span>
            <span>virallens</span>
          </Link>
        </div>
        <div className="auth-card">
          <p className="eyebrow">{mode === "signin" ? "WELCOME BACK" : "GET STARTED"}</p>
          <h2>{mode === "signin" ? "Sign in to your space" : "Create your account"}</h2>
          <p className="auth-subtitle">
            {mode === "signin"
              ? "Pick up where your documents left off."
              : "A clearer way to work with your documents."}
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <div className="label-row">
              <label htmlFor="password">Password</label>
              {mode === "signin" && <span className="label-hint">Your secure workspace</span>}
            </div>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            <button className="button button-primary auth-submit" disabled={busy}>
              {busy
                ? "Please wait..."
                : mode === "signin"
                  ? "Sign in"
                  : "Create account"}
              {!busy && <Icon name="send" size={16} />}
            </button>
          </form>

          <p className="auth-switch">
            {mode === "signin" ? "New to ViralLens?" : "Already have an account?"}{" "}
            <button
              className="text-button"
              onClick={() => {
                setError("");
                setMode(mode === "signin" ? "signup" : "signin");
              }}
            >
              {mode === "signin" ? "Create an account" : "Sign in"}
            </button>
          </p>
          <p className="auth-privacy">
            Your documents stay yours. We only use their contents to answer your
            questions.
          </p>
        </div>
        <p className="mobile-copyright">VIRALLENS DOCUMENT INTELLIGENCE</p>
      </section>
    </main>
  );
}

export default function Home() {
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState("");
  const [documents, setDocuments] = useState<LibraryDocument[]>([]);
  const [activeDocumentId, setActiveDocumentId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [notice, setNotice] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadPhase, setUploadPhase] = useState<
    "uploading" | "processing" | null
  >(null);
  const [asking, setAsking] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const uploadInput = useRef<HTMLInputElement>(null);
  const messageEnd = useRef<HTMLDivElement>(null);

  const activeDocument =
    documents.find((document) => document.id === activeDocumentId) ?? null;

  useEffect(() => {
    let active = true;

    void apiFetch<User>("/auth/me")
      .then((currentUser) => {
        if (!active) {
          return;
        }

        setUser(currentUser);
        try {
          const savedDocuments = readLibrary(currentUser.id);
          setDocuments(savedDocuments);
          setActiveDocumentId(savedDocuments[0]?.id ?? null);
        } catch {
          setNotice("Saved document history could not be loaded.");
        }
        setAuthLoading(false);
      })
      .catch((error: unknown) => {
        if (!active) {
          return;
        }

        if (!(error instanceof ApiError) || ![401, 404].includes(error.status)) {
          setAuthError(
            error instanceof Error
              ? error.message
              : "Unable to connect to the backend API.",
          );
        }
        setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const signedInUserId = user?.id;
  useEffect(() => {
    if (!signedInUserId) {
      return;
    }

    let active = true;
    const refreshDocumentStatuses = async () => {
      const savedDocuments = readLibrary(signedInUserId);
      const refreshedDocuments = await Promise.all(
        savedDocuments.map(async (document) => {
          try {
            const current = await apiFetch<DocumentStatusResponse>(
              `/documents/${encodeURIComponent(document.id)}/status`,
            );
            return { ...document, status: current.status };
          } catch (error) {
            if (error instanceof ApiError && error.status === 404) {
              return document;
            }
            throw error;
          }
        }),
      );

      if (!active) {
        return;
      }

      setDocuments(refreshedDocuments);
      window.localStorage.setItem(
        libraryStorageKey(signedInUserId),
        JSON.stringify(refreshedDocuments),
      );
    };

    void refreshDocumentStatuses().catch((error: unknown) => {
      if (active) {
        setNotice(
          error instanceof Error
            ? `Could not refresh document statuses: ${error.message}`
            : "Could not refresh document statuses.",
        );
      }
    });

    return () => {
      active = false;
    };
  }, [signedInUserId]);

  useEffect(() => {
    messageEnd.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  function handleAuthenticated(nextUser: User) {
    setUser(nextUser);
    setAuthError("");
    try {
      const savedDocuments = readLibrary(nextUser.id);
      setDocuments(savedDocuments);
      setActiveDocumentId(savedDocuments[0]?.id ?? null);
    } catch {
      setDocuments([]);
      setActiveDocumentId(null);
      setNotice("Saved document history could not be loaded in this browser.");
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    setNotice("");

    try {
      await apiFetch<null>("/auth/signout", { method: "POST" });
      setUser(null);
      setDocuments([]);
      setActiveDocumentId(null);
      setMessages([]);
      setQuestion("");
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Unable to sign out right now.",
      );
    } finally {
      setSigningOut(false);
    }
  }

  async function handleUpload(file: File) {
    if (!user) {
      return;
    }

    if (!file.name.toLowerCase().endsWith(".pdf") || file.type !== "application/pdf") {
      setNotice("Choose a PDF file to upload.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setNotice("This PDF is larger than the 10 MiB upload limit.");
      return;
    }

    setUploading(true);
    setUploadPhase("uploading");
    setNotice("");
    const formData = new FormData();
    formData.append("file", file);

    try {
      const uploaded = await apiFetch<UploadedDocument>("/documents", {
        method: "POST",
        body: formData,
      });
      const savedDocument: LibraryDocument = {
        id: uploaded.id,
        title: uploaded.title,
        status: uploaded.versions[0]?.status ?? "PENDING",
      };
      const nextDocuments = [
        savedDocument,
        ...documents.filter((document) => document.id !== savedDocument.id),
      ];

      setDocuments(nextDocuments);
      setActiveDocumentId(savedDocument.id);
      setMessages([]);
      setQuestion("");
      try {
        window.localStorage.setItem(
          libraryStorageKey(user.id),
          JSON.stringify(nextDocuments),
        );
      } catch {
        setNotice("Document uploaded, but this browser could not save its library.");
      }

      if (savedDocument.status === "FAILED") {
        throw new Error("The PDF was uploaded, but document processing failed.");
      }

      if (savedDocument.status !== "READY") {
        setUploadPhase("processing");
        setNotice("");
        let consecutiveErrors = 0;

        while (true) {
          await new Promise((resolve) => setTimeout(resolve, 3000));

          let documentStatus: DocumentStatusResponse;
          try {
            documentStatus = await apiFetch<DocumentStatusResponse>(
              `/documents/${encodeURIComponent(savedDocument.id)}/status`,
            );
            consecutiveErrors = 0;
          } catch (error) {
            if (error instanceof ApiError && [401, 404].includes(error.status)) {
              throw error;
            }

            consecutiveErrors += 1;
            if (consecutiveErrors >= 10) {
              throw new Error(
                "The PDF is still processing, but status checks cannot reach the backend. Your upload was accepted; check again shortly.",
              );
            }
            continue;
          }

          setDocuments((current) =>
            current.map((document) =>
              document.id === savedDocument.id
                ? { ...document, status: documentStatus.status }
                : document,
            ),
          );
          try {
            const storedDocuments = readLibrary(user.id);
            const updatedDocuments = storedDocuments.some(
              (document) => document.id === savedDocument.id,
            )
              ? storedDocuments.map((document) =>
                  document.id === savedDocument.id
                    ? { ...document, status: documentStatus.status }
                    : document,
                )
              : [
                  { ...savedDocument, status: documentStatus.status },
                  ...storedDocuments,
                ];
            window.localStorage.setItem(
              libraryStorageKey(user.id),
              JSON.stringify(updatedDocuments),
            );
          } catch {
            setNotice("Processing continues, but the library could not be saved.");
          }

          if (documentStatus.status === "READY") {
            setNotice("");
            break;
          }
          if (documentStatus.status === "FAILED") {
            throw new Error(
              "The PDF was uploaded, but document processing failed. Try uploading it again.",
            );
          }
        }
      }
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "The PDF could not be uploaded.",
      );
    } finally {
      setUploading(false);
      setUploadPhase(null);
      if (uploadInput.current) {
        uploadInput.current.value = "";
      }
    }
  }

  async function askQuestion(text = question) {
    const cleanQuestion = text.trim();
    if (!activeDocument || !cleanQuestion || asking) {
      return;
    }

    setNotice("");
    setQuestion("");
    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", content: cleanQuestion },
    ]);
    setAsking(true);

    try {
      const response = await apiFetch<AnswerResponse>(
        `/documents/${encodeURIComponent(activeDocument.id)}/query`,
        {
          method: "POST",
          body: JSON.stringify({ question: cleanQuestion }),
        },
      );
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: response.answer,
          citations: response.citations,
        },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "I couldn't answer that just now. Please try again.",
          isError: true,
        },
      ]);
    } finally {
      setAsking(false);
    }
  }

  function handleQuestionKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void askQuestion();
    }
  }

  if (authLoading) {
    return (
      <main className="loading-screen">
        <span className="loading-mark">
          <Icon name="sparkle" size={22} />
        </span>
        <p>Opening your workspace...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        onAuthenticated={handleAuthenticated}
        initialError={authError}
      />
    );
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <Link
          className="brand brand-light sidebar-brand"
          href="/"
          aria-label="ViralLens home"
        >
          <span className="brand-mark">
            <Icon name="sparkle" size={20} />
          </span>
          <span>virallens</span>
        </Link>

        <button
          className="button button-lime new-document-button"
          onClick={() => uploadInput.current?.click()}
          disabled={uploading}
        >
          <Icon name="plus" size={18} />
          {uploadPhase === "uploading"
            ? "Uploading PDF..."
            : uploadPhase === "processing"
              ? "Processing PDF..."
              : "Add a document"}
        </button>
        <input
          ref={uploadInput}
          className="visually-hidden"
          type="file"
          accept="application/pdf,.pdf"
          aria-label="Choose a PDF document"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              void handleUpload(file);
            }
          }}
        />

        <div className="sidebar-section-heading">
          <span>Your library</span>
          <span className="document-count">{documents.length}</span>
        </div>
        <div className="document-list">
          {documents.length === 0 ? (
            <p className="library-empty">
              Your uploaded documents will appear here.
            </p>
          ) : (
            documents.map((document) => (
              <button
                className={`document-item ${document.id === activeDocumentId ? "document-item-active" : ""}`}
                key={document.id}
                onClick={() => {
                  setActiveDocumentId(document.id);
                  setMessages([]);
                  setQuestion("");
                  setNotice("");
                }}
              >
                <span className="document-item-icon">
                  <Icon name="file" size={17} />
                </span>
                <span className="document-item-copy">
                  <span className="document-item-title">{document.title}</span>
                  <span className="document-item-status">
                    <span className="status-dot" />
                    {document.status.toLowerCase()}
                  </span>
                </span>
              </button>
            ))
          )}
        </div>

        <div className="sidebar-bottom">
          <div className="privacy-chip">
            <span className="privacy-dot" />
            <span>Your space is private</span>
          </div>
          <div className="user-card">
            <span className="avatar">{user.email.slice(0, 1).toUpperCase()}</span>
            <span className="user-email" title={user.email}>
              {user.email}
            </span>
            <button
              className="icon-button signout-button"
              onClick={() => void handleSignOut()}
              aria-label="Sign out"
              title="Sign out"
              disabled={signingOut}
            >
              <Icon name="logout" size={17} />
            </button>
          </div>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-separator">/</span>
            <span className="breadcrumb-current">
              {activeDocument?.title ?? "Document intelligence"}
            </span>
          </div>
          <div className="topbar-right">
            {documents.length > 1 && (
              <select
                className="mobile-document-select"
                aria-label="Choose a document"
                value={activeDocumentId ?? ""}
                onChange={(event) => {
                  setActiveDocumentId(event.target.value);
                  setMessages([]);
                  setQuestion("");
                  setNotice("");
                }}
              >
                {documents.map((document) => (
                  <option value={document.id} key={document.id}>
                    {document.title}
                  </option>
                ))}
              </select>
            )}
            <span className="topbar-status">
              <span className="status-dot" />
              AI workspace
            </span>
            <span className="topbar-avatar">
              {user.email.slice(0, 1).toUpperCase()}
            </span>
          </div>
        </header>

        {notice && (
          <div className="notice" role="status">
            <span>{notice}</span>
            <button
              className="notice-dismiss"
              onClick={() => setNotice("")}
              aria-label="Dismiss message"
            >
              ×
            </button>
          </div>
        )}
        {uploadPhase === "processing" && (
          <div className="processing-notice" role="status">
            <span className="processing-spinner" />
            <span>
              PDF uploaded. Extracting text and generating embeddings. Large
              documents can take a few minutes; you can keep this page open.
            </span>
          </div>
        )}

        {activeDocument ? (
          <section className="chat-workspace">
            <div className="chat-heading">
              <div>
                <p className="eyebrow">DOCUMENT Q&A</p>
                <h1>Let’s find your answer.</h1>
                <p className="chat-heading-copy">
                  {activeDocument.status === "READY" ? (
                    <>
                      Ask a question about <strong>{activeDocument.title}</strong>.
                      Answers include page citations.
                    </>
                  ) : activeDocument.status === "FAILED" ? (
                    <>Processing failed. Upload the PDF again to retry.</>
                  ) : (
                    <>Your document is being prepared. You can ask questions once processing finishes.</>
                  )}
                </p>
              </div>
              <span
                className="ready-badge"
                data-status={activeDocument.status.toLowerCase()}
              >
                <span className="status-dot" />
                {activeDocument.status.toLowerCase()}
              </span>
            </div>

            <div className="conversation">
              {messages.length === 0 ? (
                <div className="welcome-panel">
                  <span className="welcome-icon">
                    <Icon name="sparkle" size={22} />
                  </span>
                  <p className="eyebrow">A GOOD PLACE TO START</p>
                  <h2>What would you like to know?</h2>
                  <p>
                    {activeDocument.status === "READY"
                      ? "I’ll search this document and ground the answer in its content."
                      : activeDocument.status === "FAILED"
                        ? "This document could not be processed."
                        : "Text extraction and embedding generation are in progress."}
                  </p>
                  <div className="suggestion-list">
                    {suggestedQuestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        className="suggestion-button"
                        disabled={asking || activeDocument.status !== "READY"}
                        onClick={() => void askQuestion(suggestion)}
                      >
                        <span>{suggestion}</span>
                        <span aria-hidden="true">↗</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="message-list" aria-live="polite">
                  {messages.map((message) => (
                    <article
                      className={`message-row message-${message.role}`}
                      key={message.id}
                    >
                      {message.role === "assistant" && (
                        <span className="assistant-avatar">
                          <Icon name="sparkle" size={16} />
                        </span>
                      )}
                      <div
                        className={`message-content ${message.isError ? "message-error" : ""}`}
                      >
                        <p className="message-role">
                          {message.role === "user" ? "You" : "ViralLens"}
                        </p>
                        <p className="message-text">{message.content}</p>
                        {message.citations && message.citations.length > 0 && (
                          <div className="citation-list">
                            {message.citations.map((citation) => (
                              <span
                                className="citation-chip"
                                key={`${citation.chunkId}-${citation.pageNumber}`}
                                title={`Source chunk ${citation.chunkId}`}
                              >
                                <Icon name="file" size={13} />
                                {citation.pageNumber
                                  ? `Page ${citation.pageNumber}`
                                  : "Page unknown"}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </article>
                  ))}
                  {asking && (
                    <article className="message-row message-assistant">
                      <span className="assistant-avatar">
                        <Icon name="sparkle" size={16} />
                      </span>
                      <div className="message-content">
                        <p className="message-role">ViralLens</p>
                        <div className="typing-indicator" aria-label="Thinking">
                          <span />
                          <span />
                          <span />
                        </div>
                      </div>
                    </article>
                  )}
                  <div ref={messageEnd} />
                </div>
              )}
            </div>

            <form
              className="composer"
              onSubmit={(event) => {
                event.preventDefault();
                void askQuestion();
              }}
            >
              <textarea
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                onKeyDown={handleQuestionKeyDown}
                placeholder="Ask anything about this document..."
                aria-label="Your question"
                rows={2}
                disabled={asking || activeDocument.status !== "READY"}
              />
              <div className="composer-footer">
                <span className="composer-hint">
                  <Icon name="sparkle" size={14} />
                  {activeDocument.status === "READY"
                    ? "Grounded in your document"
                    : activeDocument.status === "FAILED"
                      ? "Document processing failed"
                      : "Preparing your document"}
                  <span className="hint-divider">·</span>
                  Enter to send
                </span>
                <button
                  className="send-button"
                  type="submit"
                  disabled={
                    asking ||
                    activeDocument.status !== "READY" ||
                    !question.trim()
                  }
                  aria-label="Send question"
                >
                  <Icon name="send" size={17} />
                </button>
              </div>
            </form>
            <p className="disclaimer">
              AI can make mistakes. Check the cited pages in your source document.
            </p>
          </section>
        ) : (
          <section className="empty-workspace">
            <div className="empty-hero">
              <div className="hero-art" aria-hidden="true">
                <span className="hero-orbit hero-orbit-a" />
                <span className="hero-orbit hero-orbit-b" />
                <span className="hero-orbit hero-orbit-c" />
                <span className="hero-paper hero-paper-back" />
                <span className="hero-paper hero-paper-front">
                  <span />
                  <span />
                  <span />
                  <b>
                    <Icon name="sparkle" size={18} />
                  </b>
                </span>
              </div>
              <p className="eyebrow">MAKE YOUR DOCUMENTS WORK FOR YOU</p>
              <h1>Clarity is just<br />one question away.</h1>
              <p className="empty-description">
                Upload a PDF to get started. ViralLens will find the useful
                details and help you explore them with answers grounded in your
                source.
              </p>
              <button
                className="button button-primary empty-upload-button"
                onClick={() => uploadInput.current?.click()}
                disabled={uploading}
              >
                <Icon name="upload" size={18} />
                {uploadPhase === "uploading"
                  ? "Uploading your PDF..."
                  : uploadPhase === "processing"
                    ? "Preparing your PDF..."
                    : "Upload a PDF"}
              </button>
              <p className="upload-hint">PDF files up to 10 MiB</p>
            </div>
            <div className="feature-strip">
              <div className="feature-item">
                <span className="feature-number">01</span>
                <div>
                  <h3>Bring it in</h3>
                  <p>Upload a PDF from your device.</p>
                </div>
              </div>
              <div className="feature-item">
                <span className="feature-number">02</span>
                <div>
                  <h3>Get specific</h3>
                  <p>Ask questions in your own words.</p>
                </div>
              </div>
              <div className="feature-item">
                <span className="feature-number">03</span>
                <div>
                  <h3>See the source</h3>
                  <p>Follow answers back to their pages.</p>
                </div>
              </div>
            </div>
          </section>
        )}

        <footer className="main-footer">
          <span>VIRALLENS · DOCUMENT INTELLIGENCE</span>
          <span>Thoughtful answers, with sources.</span>
        </footer>
      </section>
    </main>
  );
}
