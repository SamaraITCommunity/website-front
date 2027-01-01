export HOST_UID := $(shell id -u)
export HOST_GID := $(shell id -g)

mode = development
env_files = .env.$(mode) $(wildcard .env.local .env.$(mode).local)
compose = docker compose $(addprefix --env-file ,$(env_files))
run = $(compose) run --rm --build node

.PHONY: init network image up down restart logs shell build build-dev typecheck generate-api clean

init: network image

network:
	@settings=$$($(compose) config --environment) || exit 1; \
	network=$$(printf '%s\n' "$$settings" | sed -n 's/^NETWORK=//p'); \
	subnet=$$(printf '%s\n' "$$settings" | sed -n 's/^NETWORK_SUBNET=//p'); \
	docker network inspect "$$network" >/dev/null 2>&1 || docker network create --subnet "$$subnet" "$$network"

image:
	$(compose) build node

up: network
	$(compose) up -d --build --renew-anon-volumes node

down:
	$(compose) down

restart: down
	$(MAKE) up

logs:
	$(compose) logs -f node

shell: network
	$(run) sh

build: mode = production
build: network
	$(run) npm run build

build-dev: network
	$(run) npm run build:dev

typecheck: network
	$(run) npm run typecheck

generate-api: network
	$(run) npm run generate:api

clean:
	@test ! -e dist || test -d dist/_next/static
	rm -rf dist
