# Dashboard Template

An admin dashboard to start a new project from. It is not made for one company: the name, the colours and the data are yours to change.

![The dashboard with revenue, orders, customers and tasks](docs/dashboard.webp)

It runs on built-in sample data, so you can open it and click through everything without a server or a database. All people, companies and numbers in it are made up.

## Pages

- **Dashboard:** revenue, orders, new customers and open tasks, with the latest orders and the next tasks
- **Analytics:** revenue, orders and customers by month, best sellers and best customers, for 6 or 12 months. Every chart can also be shown as a table.
- **Customers:** search, filter, add, edit and delete, and a profile with orders and a timeline of calls, emails, meetings and notes
- **Orders** and **Tasks**
- **Users:** accounts and their roles
- **Settings:** profile, light or dark theme, and the password when the real server is used

It also works on phones.

## Try it

You need Node.js 20.19 or newer, or 22.12 or newer. With an older version the install seems to work, but the website does not start.

```bash
npm install
npm run dev
```

Open http://localhost:5173 and choose one of the sample accounts. What you change is kept in your browser. Settings has a button that puts the sample data back.

## Roles

|                                                | Admin | Manager | Member |
| ---------------------------------------------- | ----- | ------- | ------ |
| See the dashboard, customers, orders and tasks | Yes   | Yes     | Yes    |
| Add and edit customers, orders and tasks       | Yes   | Yes     | Yes    |
| Delete customers, orders and tasks             | Yes   | Yes     | No     |
| See analytics                                  | Yes   | Yes     | No     |
| Manage users                                   | Yes   | No      | No     |

The list is in `shared/permissions.ts`. The website uses it to show or hide things, and the server uses the same list to allow or refuse a request.

## Use the real server

The `server` folder has an API with Express and MongoDB.

1. Copy `.env.example` to `.env`.
2. Set `VITE_API_BASE_URL=http://localhost:3000/api` and, if needed, `MONGODB_URI`.
3. If you want the sample data in the database, run `npm run seed`. It only fills an empty database, and it prints the password of the sample accounts.
4. Run `npm run server:dev`, and `npm run dev` in a second terminal.

Without the sample data, the first account you register becomes the admin.

Before you put it online:

- Set `NODE_ENV=production`, `FRONTEND_URL`, `JWT_SECRET` and `JWT_REFRESH_SECRET`.
- Serve the website and the API from the same domain, for example `app.example.com` and `api.example.com`. The sign-in cookie is not sent between different domains.
- Connect an email service in `server/controllers/auth.controller.ts`. Links for a forgotten password are only written to the server log during development.

## Make it yours

| What                    | Where                                                     |
| ----------------------- | --------------------------------------------------------- |
| Name                    | `VITE_APP_NAME` in `.env`, and the title in `index.html`  |
| Colours, light and dark | `src/index.css`                                           |
| Logo                    | `src/components/shared/Logo.tsx` and `public/favicon.svg` |
| Menu                    | `src/config/navigation.ts`                                |
| Roles and permissions   | `shared/permissions.ts`                                   |
| Sample data             | `shared/sample-data.ts`                                   |

## Folders

```
src/       the website: pages, components, and demo/ for the sample data mode
server/    the API: routes, controllers, services, models
shared/    used by both: permissions, month helpers, sample data
```

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```

## Built with

React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Recharts, Express, MongoDB

Made by [Muhammad Sameer Khan](https://mhdsameerkhan.vercel.app)
