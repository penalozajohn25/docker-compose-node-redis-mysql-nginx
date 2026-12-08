# Docker Compose: Node.js, Redis, MySQL y Nginx

Proyecto de ejemplo para practicar la orquestación de múltiples servicios con **Docker Compose**. Incluye una aplicación Node.js con Express, Redis como servicio de caché, MySQL como base de datos y Nginx como proxy inverso.

## Arquitectura

```text
                    Navegador
                        |
                 http://localhost:8080
                        |
                  Nginx (80)
                        |
                 Reverse proxy
                        |
                 Node.js / Express
                    (8080)
                        |
              +---------+---------+
              |                   |
           Redis 7              MySQL
           (6379)               (3306)
```

### Servicios

| Servicio | Imagen / tecnología | Función |
|---|---|---|
| `nginx-proxy` | `nginx:1.27-alpine` | Recibe las peticiones HTTP y las reenvía a Node.js. |
| `web-node` | Node.js 22 Alpine + Express | Ejecuta la aplicación web y consulta el estado de Redis. |
| `cache-redis` | `redis:7-alpine` | Proporciona el servicio Redis. |
| `db` | MySQL configurable | Servicio de base de datos con almacenamiento persistente. |

## Tecnologías

- Docker
- Docker Compose
- Node.js 22
- Express 4
- Redis 7
- MySQL
- Nginx

## Requisitos

- Docker instalado.
- Docker Compose (plugin `docker compose`).
- Git (opcional, para clonar el repositorio).

## Estructura del proyecto

```text
.
docker-compose-node-redis-mysql-nginx/
│
├── app/
│   ├── src/
│   │   ├── app.js
│   │   └── app-redis.js
│   │
│   ├── package.json
│   ├── package-lock.json
│   └── Dockerfile
│
├── nginx/
│   └── nginx.conf
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

> El archivo `app.js` contiene un servidor HTTP básico de ejemplo. El contenedor ejecuta `app-redis.js`, que utiliza Express y Redis.

## Configuración

1. Clona el repositorio:

   ```bash
   git clone https://github.com/USUARIO/REPOSITORIO.git
   cd REPOSITORIO
   ```

2. Crea tu archivo de variables de entorno a partir del ejemplo:

   ```bash
   cp .env.example .env
   ```

3. Configura los valores de `.env` según tu entorno:

   ```dotenv
   TAG=8.0
   MYSQL_DATABASE=app_database
   MYSQL_USER=app_user
   MYSQL_PASSWORD=change_me
   MYSQL_ROOT_PASSWORD=change_root_me
   DB_PORT=3306
   ```

   Usa contraseñas propias y seguras. No subas el archivo `.env` al repositorio.

## Ejecución

Construye la imagen de Node.js e inicia los servicios:

```bash
docker compose up --build -d
```

Comprueba el estado de los contenedores:

```bash
docker compose ps
```

Consulta los logs:

```bash
docker compose logs -f
```

Para consultar los logs de un servicio concreto:

```bash
docker compose logs -f web-node
docker compose logs -f cache-redis
docker compose logs -f db
docker compose logs -f nginx-proxy
```

## Acceso a la aplicación

Abre en el navegador:

```text
http://localhost:8080
```

La aplicación muestra el hostname del contenedor Node.js, el estado de conexión con Redis y la versión del servidor Redis.

## Redes y persistencia

El proyecto define dos redes:

- `net1`: conecta Nginx con Node.js.
- `net2`: conecta Node.js con Redis y MySQL.

Esta separación permite que Nginx no tenga conexión directa con los servicios de Redis y MySQL.

MySQL utiliza el volumen nombrado `db_data`, montado en `/var/lib/mysql`, para conservar sus datos aunque se elimine y vuelva a crear el contenedor.

## Detener los servicios

Detener y eliminar los contenedores:

```bash
docker compose down
```

Detener los servicios y eliminar también los volúmenes (esto elimina los datos persistidos de MySQL):

```bash
docker compose down -v
```

## Consideraciones técnicas

- El código Node.js se conecta a Redis usando el hostname `cache-redis-container` (el `container_name` configurado en Compose) y el puerto interno `6379`. En proyectos Compose suele ser preferible utilizar el nombre del servicio `cache-redis` para el descubrimiento DNS.
- Nginx escucha en el puerto `80` dentro del contenedor y publica el puerto `8080` en el host.
- MySQL cuenta con un healthcheck y Node.js espera a que la comprobación de salud de la base de datos sea satisfactoria.
- El Compose declara dos réplicas para `web-node`. El comportamiento de `deploy.replicas` depende del modo y la implementación de Compose. Además, la resolución dinámica de las réplicas en el `upstream` de Nginx debe verificarse antes de considerar que el balanceo está funcionando correctamente.
- MySQL está levantado y configurado, pero la aplicación actual no implementa todavía operaciones contra esa base de datos.

## Autor

**John Peñaloza**

- GitHub: [@penalozajohn25](https://github.com/penalozajohn25)
- Portfolio: [programadorjohnpenaloza.netlify.app](https://programadorjohnpenaloza.netlify.app)
