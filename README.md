# Control Center

> The magestic monolith

## Description

Control Center is the modular monolithic RESTful API services powering the entire creathor africa system ecosystem.

> [Architecture documentation](https://github.com/Creathors/architecture/blob/main/system-design.drawio)
## Installation (Local development)

### Pre-requisites
- Nodejs (>= v16)
- Docker
- Docker Compose

CD into the project root directory and install the project dependencies.

```bash
$ npm install
```

Start the shared development infrasture containers (postgres, redis)

```bash
$ docker-compose up --build
```

### Running the app

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

### Testing

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```
