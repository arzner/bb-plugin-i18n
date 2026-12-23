# The live check (tools/livecheck.mjs) in a container: `npm run livecheck:docker`
# builds this image and runs it (tools/livecheck-docker.mjs).
#
# Build context: the repository root; Dockerfile.dockerignore next to this file
# limits it to package.json, package-lock.json and the entrypoint.
#
# Layers, from the one that changes least:
#   1. Debian, Google Chrome and Debian's CJK font (shared by every tag);
#   2. bb-app at BB_APP_VERSION (one per bb version, from dict/source/meta.json);
#   3. the plugin's npm dependencies from package-lock.json;
#   4. the entrypoint.

FROM node:24-bookworm-slim

# Google Chrome stable, the browser CI's runner has and `channel: "chrome"`
# finds; Debian's fonts-noto-cjk (CI pins Ubuntu 26.04's, a newer version:
# #417), so zh-CN renders Han characters;
# iproute2 and iptables for the entrypoint's isolation; git because bb expects it.
RUN set -eux; \
    arch="$(dpkg --print-architecture)"; \
    [ "$arch" = amd64 ] || { echo "Google Chrome has no Linux build for $arch" >&2; exit 1; }; \
    apt-get update -qq; \
    apt-get install -y -qq --no-install-recommends ca-certificates curl gnupg git iproute2 iptables fonts-noto-cjk; \
    install -d -m 0755 /etc/apt/keyrings; \
    curl -fsSL https://dl.google.com/linux/linux_signing_key.pub | gpg --dearmor -o /etc/apt/keyrings/google-chrome.gpg; \
    echo "deb [arch=amd64 signed-by=/etc/apt/keyrings/google-chrome.gpg] https://dl.google.com/linux/chrome/deb/ stable main" \
      > /etc/apt/sources.list.d/google-chrome.list; \
    apt-get update -qq; \
    apt-get install -y -qq --no-install-recommends google-chrome-stable; \
    apt-get purge -y -qq gnupg; \
    apt-get autoremove -y -qq; \
    rm -rf /var/lib/apt/lists/*; \
    test -n "$(fc-list :lang=zh-cn family)"; \
    google-chrome-stable --version

# Declared here, not at the top: a new bb version reuses the layers above.
ARG BB_APP_VERSION
RUN set -eux; \
    test -n "$BB_APP_VERSION"; \
    npm install -g "bb-app@${BB_APP_VERSION}" --no-audit --no-fund --loglevel=error; \
    npm cache clean --force

# The plugin's dependencies (playwright-core for the check, the SDK and UI
# packages for the build at install). Lifecycle scripts are not needed: they
# only build better-sqlite3 for the unit tests.
WORKDIR /opt/livecheck
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund --loglevel=error && npm cache clean --force

COPY docker/livecheck/entrypoint.sh /usr/local/bin/livecheck-entrypoint

LABEL org.opencontainers.image.title="bb-plugin-i18n live check" \
      org.opencontainers.image.source="https://github.com/arzner/bb-plugin-i18n" \
      bb-plugin-i18n.bb-app="${BB_APP_VERSION}"

ENTRYPOINT ["/usr/local/bin/livecheck-entrypoint"]
