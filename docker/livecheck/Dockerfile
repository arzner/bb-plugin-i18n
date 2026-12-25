# The live check (tools/livecheck.mjs) in a container: `npm run livecheck:docker`
# builds this image and runs it (tools/livecheck-docker.mjs).
#
# Build context: the repository root; Dockerfile.dockerignore next to this file
# limits it to package.json, package-lock.json, the CJK font's pin, CI's
# retry script, tools/livecheck-toolchain.mjs with its lock (tools/livecheck-lock.mjs)
# and the entrypoint.
#
# Layers, from the one that changes least:
#   1. Debian and Google Chrome (shared by every tag);
#   2. CI's CJK font, the pinned package of .github/actions/cjk-font (#417);
#   3. bb-app at BB_APP_VERSION (one per bb version, from dict/source/meta.json);
#   4. bb's plugin build toolchain for that bb (#425);
#   5. the plugin's npm dependencies from package-lock.json;
#   6. the entrypoint.
#
# What npm downloads here has a time limit per try and three tries
# (.github/scripts/retry.sh, as in CI): npm does not retry a failed DNS
# lookup (EAI_AGAIN) itself.

FROM node:24-bookworm-slim

# Google Chrome stable, the browser CI's runner has and `channel: "chrome"`
# finds (with fontconfig and its only other font, fonts-liberation); iproute2
# and iptables for the entrypoint's isolation; git because bb expects it. Not
# Debian's fonts-noto-cjk: an older version than CI's (#417).
RUN set -eux; \
    arch="$(dpkg --print-architecture)"; \
    [ "$arch" = amd64 ] || { echo "Google Chrome has no Linux build for $arch" >&2; exit 1; }; \
    apt-get update -qq; \
    apt-get install -y -qq --no-install-recommends ca-certificates curl gnupg git iproute2 iptables; \
    install -d -m 0755 /etc/apt/keyrings; \
    curl -fsSL https://dl.google.com/linux/linux_signing_key.pub | gpg --dearmor -o /etc/apt/keyrings/google-chrome.gpg; \
    echo "deb [arch=amd64 signed-by=/etc/apt/keyrings/google-chrome.gpg] https://dl.google.com/linux/chrome/deb/ stable main" \
      > /etc/apt/sources.list.d/google-chrome.list; \
    apt-get update -qq; \
    apt-get install -y -qq --no-install-recommends google-chrome-stable; \
    apt-get purge -y -qq gnupg; \
    apt-get autoremove -y -qq; \
    rm -rf /var/lib/apt/lists/*; \
    command -v fc-list; \
    google-chrome-stable --version

# The CJK font CI installs (#417): fonts-noto-cjk of Ubuntu 26.04, the file
# pinned by version and SHA-256 in .github/actions/cjk-font/fonts-noto-cjk.env,
# which CI's action reads too. It has no dependencies; dpkg installs it on
# Debian (and would replace Debian's own, were it there). From the Ubuntu
# archive, a minute per try, two mirrors, two rounds; the checksum decides.
# Without it zh-CN, zh-TW, ja and ko render boxes, and so does the language
# menu of every language.
COPY .github/actions/cjk-font/fonts-noto-cjk.env /opt/livecheck/fonts-noto-cjk.env
RUN set -eux; \
    pin=/opt/livecheck/fonts-noto-cjk.env; \
    version="$(sed -n 's/^VERSION=//p' "$pin")"; \
    sha256="$(sed -n 's/^SHA256=//p' "$pin")"; \
    echo "$version" | grep -Eqx '[0-9]+:[0-9A-Za-z.+~-]+'; \
    echo "$sha256" | grep -Eqx '[0-9a-f]{64}'; \
    file="fonts-noto-cjk_${version#*:}_all.deb"; \
    deb="/tmp/$file"; \
    for round in 1 2; do \
      for mirror in http://archive.ubuntu.com/ubuntu https://mirrors.edge.kernel.org/ubuntu; do \
        if curl --fail --silent --show-error --location --connect-timeout 15 --max-time 60 \
             --speed-limit 1000000 --speed-time 15 --output "$deb" "$mirror/pool/main/f/fonts-noto-cjk/$file" && \
           echo "$sha256  $deb" | sha256sum --check --quiet --strict; then \
          break 2; \
        fi; \
        rm -f "$deb"; \
        echo "$file not fetched from $mirror (round $round)" >&2; \
      done; \
      sleep 10; \
    done; \
    echo "$sha256  $deb" | sha256sum --check --quiet --strict; \
    dpkg -i "$deb"; \
    rm -f "$deb"; \
    [ "$(dpkg-query -W -f '${Version}' fonts-noto-cjk)" = "$version" ]; \
    fc-cache -f; \
    for lang in zh-cn zh-tw ja ko; do test -n "$(fc-list ":lang=$lang" family)"; done

COPY .github/scripts/retry.sh /opt/livecheck/retry.sh

# Declared here, not at the top: a new bb version reuses the layers above.
ARG BB_APP_VERSION
RUN set -eux; \
    test -n "$BB_APP_VERSION"; \
    bash /opt/livecheck/retry.sh 3 npm install -g "bb-app@${BB_APP_VERSION}" --no-audit --no-fund --loglevel=error; \
    npm cache clean --force

# bb's plugin build toolchain (#425): esbuild and Tailwind at the versions
# this bb-app pins, installed as bb installs them and checked (each package
# loads, esbuild's binary runs) by tools/livecheck-toolchain.mjs, three tries,
# into LIVECHECK_TOOLCHAINS. The check copies it into the throwaway bb's data
# directory before the bb starts, so `bb plugin install` downloads nothing
# while the check runs. A bb whose toolchain code the script was not checked
# against gets none (exit code 3); its runs download the toolchain as before.
ENV LIVECHECK_TOOLCHAINS=/opt/livecheck/toolchains
COPY tools/livecheck-toolchain.mjs tools/livecheck-lock.mjs /opt/livecheck/tools/
RUN set -eux; \
    status=0; \
    node /opt/livecheck/tools/livecheck-toolchain.mjs --bb-app "$(npm root -g)/bb-app" || status=$?; \
    [ "$status" = 0 ] || [ "$status" = 3 ]; \
    npm cache clean --force

# The plugin's dependencies (playwright-core for the check, the SDK and UI
# packages for the build at install). Lifecycle scripts are not needed: they
# only build better-sqlite3 for the unit tests.
WORKDIR /opt/livecheck
COPY package.json package-lock.json ./
RUN bash /opt/livecheck/retry.sh 5 npm ci --ignore-scripts --no-audit --no-fund --loglevel=error && npm cache clean --force

COPY docker/livecheck/entrypoint.sh /usr/local/bin/livecheck-entrypoint

LABEL org.opencontainers.image.title="bb-plugin-i18n live check" \
      org.opencontainers.image.source="https://github.com/arzner/bb-plugin-i18n" \
      bb-plugin-i18n.bb-app="${BB_APP_VERSION}"

ENTRYPOINT ["/usr/local/bin/livecheck-entrypoint"]
