# Chowk ADR 0005: API envelope and error codes

**Context:** Multiple clients need predictable success, pagination, and failure responses.

**Decision:** Use the documented JSON envelope, stable shared error codes, and versioned `/api/v1` routes.

**Consequences:** Clients can handle errors consistently; breaking API changes require a new version.
