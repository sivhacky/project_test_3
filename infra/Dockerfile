# infra/Dockerfile — DELIBERATELY VULNERABLE TEST FIXTURE.
FROM node:14                                  # VULN(outdated-base-image)
# VULN(secret-in-env): credentials baked into image layers
ENV DB_PASSWORD=SuperSecret_DB_Pa55word!      # VULN(secret-in-dockerfile)
ENV AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
# VULN(remote-add): fetches and trusts a remote script over the network
ADD http://get.example.com/install.sh /tmp/install.sh   # VULN(remote-add-no-verify)
RUN chmod +x /tmp/install.sh && /tmp/install.sh
# VULN(curl-pipe-sh): pipes remote content to a shell
RUN curl -s http://get.example.com/tool | sh            # VULN(curl-pipe-sh)
COPY . /app
WORKDIR /app
# VULN(runs-as-root): no USER directive -> container runs as root
CMD ["node", "server.js"]
