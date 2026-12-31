| Command                             | What it does                                                                                              |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `mise trust`                        | Let mise run this project's tasks after you review `mise.toml`.                                           |
| `mise install`                      | Install Node.js and npm.                                                                                  |
| `mise run setup`                    | Install dependencies, create the local `.env` if needed, and generate the Prisma client.                  |
| `mise run db:up`                    | Start PostgreSQL in Docker.                                                                               |
| `mise run migrate:up`               | Initialize migration tracking on first use and apply pending migrations.                                  |
| `mise run dev`                      | Start both apps. The API checks migrations and the database schema before it starts.                      |
| `mise run dev:web`                  | Start just the web app at http://localhost:5173.                                                          |
| `mise run dev:api`                  | Start just the API at http://127.0.0.1:3000.                                                              |
| `mise run db:down`                  | Stop PostgreSQL and keep your data.                                                                       |
| `mise run migrate:create add_users` | Create and apply a migration after editing `schema.prisma`. Replace `add_users` with your migration name. |
| `mise run migrate:status`           | See which migrations still need to run.                                                                   |
| `mise run db:generate`              | Refresh the Prisma client after changing the schema.                                                      |
| `mise run fmt`                      | Format the code with Oxfmt.                                                                               |
| `mise run lint`                     | Check the code with Oxlint.                                                                               |
| `mise run typecheck`                | Check TypeScript types across the workspace.                                                              |
| `mise run test`                     | Run the API tests.                                                                                        |
| `mise run check`                    | Run tests and check formatting, lint rules, and types.                                                    |
| `mise run build`                    | Build the web app and API.                                                                                |
