# syntax=docker/dockerfile:1
# Rightful ID (Zitadel v4.16.0 fork) core API image for Railway.
#
# Multi-stage build:
#   builder  - compiles the zitadel binary from this repository (CGO disabled)
#   runtime  - mirrors the official zitadel image (apps/api/Dockerfile "final"
#              stage): a scratch image containing only the binary, CA certs and
#              the passwd entry for the non-root "zitadel" user.
#
# All runtime configuration comes from ZITADEL_* environment variables
# (see cmd/zitadel.go: viper.AutomaticEnv + "ZITADEL" prefix). No secrets are
# baked into the image.

# ---------- builder ----------
FROM golang:1.26 AS builder

WORKDIR /build

# Dependencies first to leverage Docker layer caching.
COPY go.mod go.sum ./
RUN go mod download

# Full source. Generated artifacts that are gitignored (proto stubs, statik
# files, embedded console) must be present in the repository checkout for the
# build to succeed; they are committed on the rightful-core branch.
COPY . .

ENV CGO_ENABLED=0
# Build the main package (repo root; cmd/zitadel.go wires the CLI).
# ZITADEL_VERSION is surfaced by `zitadel --version`.
ARG ZITADEL_VERSION=4.16.0-rightful
RUN go build -trimpath \
    -ldflags "-X github.com/zitadel/zitadel/cmd/build.version=${ZITADEL_VERSION} -X github.com/zitadel/zitadel/cmd/build.date=$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
    -o /build/zitadel .

# The golang base image has no "zitadel" user, but the runtime stage runs as
# USER zitadel. Emit a deterministic passwd entry (same non-root uid/gid 10001
# as the official image) so the scratch runtime can resolve the user.
RUN printf 'zitadel:x:10001:10001:zitadel:/app:/sbin/nologin\n' > /build/passwd

# ---------- runtime ----------
FROM scratch

COPY --from=builder /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/

# Same non-root user/uid as the official image.
COPY --from=builder /build/passwd /etc/passwd
COPY --from=builder /build/zitadel /app/zitadel

WORKDIR /app
ENV PATH="/app:${PATH}"

EXPOSE 8080

USER zitadel

# The official image has NO CMD: its orchestrator passes the subcommand.
# `start-from-init` cold-starts zitadel: it first bootstraps the database
# (idempotent: CREATE ... IF NOT EXISTS / tolerates existing roles, databases
# and grants - see cmd/initialise/) and then runs the setup steps before
# starting the server. This is safe for an EXISTING database and matches how
# the official ghcr.io/zitadel/zitadel image is deployed (e.g. zitadel
# quickstart / compose pass `start-from-init`). For an already-bootstrapped
# database that only needs a plain server start, override the command with
# `start`.
CMD ["start-from-init"]
