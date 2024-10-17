[![Open in Codespaces](https://classroom.github.com/assets/launch-codespace-2972f46106e565e64193e422d61a12cf1da4916b45550586e14ef0a7c637dd04.svg)](https://classroom.github.com/open-in-codespaces?assignment_repo_id=15359563)

<h1 align="center" style="font-weight: bold;">AuthINC Group2 💻</h1>

<p align="center">
<a href="#tech">Technologies</a>
<a href="#started">Getting Started</a>
<a href="#routes">API Endpoints</a>
<a href="#colab">Collaborators</a>
<a href="#contribute">Contribute</a> 
</p>

<p align="center">Simple description of what your project do or how to use it</p>

<h2 id="technologies">💻 Technologies</h2>

- React
- JavaScript
- PostgreSQL
- Prisma ORM
- Docker

<h2 id="started">🚀 Getting started</h2>

Here you describe how to run your project locally

<h3>Prerequisites</h3>

Here you list all prerequisites necessary for running your project. For example:

- [NodeJS](https://github.com/)
- [Docker Desktop](https://github.com)

<h3>Cloning</h3>

How to clone your project

```bash
git clone https://github.com/SP-SOC-KH/authinc-group2.git
```

<h3>Config .env variables</h2>

Use the `.env.example` as reference to create your configuration file `.env` with your AWS Credentials

```yaml
ALGORITHM=aes-256-gcm
CUSTOM_DOMAIN_FRONTEND_URL=https://example.com
DATABASE_URL=postgresql://username:password@host:port/database?sslmode=require
EMAIL_DOMAIN=noreply@example.com
EMAIL_HOST=mail.example.com
EMAIL_PASS=your_email_password
EMAIL_PORT=587
EMAIL_USER=noreply@example.com
JWT_ACCESS_EXPIRES_IN=900000
JWT_ACCESS_SECRET_KEY=your_access_secret_key
JWT_ALGORITHM=HS256
LOCAL_FRONTEND_URL=http://localhost:3000
RENDER_FRONTEND_URL=https://example.com
SECRET_KEY=your_secret_key
```

<h3>Starting</h3>

How to start your project

```bash
cd authinc-group2
docker-compose up
```

<h2 id="routes">📍 API Endpoints</h2>

Here you can list the main routes of your API, and what are their expected request bodies.
​
| route | description  
|----------------------|-----------------------------------------------------
| <kbd>GET /authenticate</kbd> | retrieves user info see [response details](#get-auth-detail)
| <kbd>POST /authenticate</kbd> | authenticate user into the api see [request details](#post-auth-detail)

<h3 id="get-auth-detail">GET /authenticate</h3>

**RESPONSE**

```json
{
  "name": "Fernanda Kipper",
  "age": 20,
  "email": "her-email@gmail.com"
}
```

<h3 id="post-auth-detail">POST /authenticate</h3>

**REQUEST**

```json
{
  "username": "fernandakipper",
  "password": "4444444"
}
```

**RESPONSE**

```json
{
  "token": "OwoMRHsaQwyAgVoc3OXmL1JhMVUYXGGBbCTK0GBgiYitwQwjf0gVoBmkbuyy0pSi"
}
```

<h2 id="colab">🤝 Collaborators</h2>
<table>
<tr>

<td align="center">
<a href="https://github.com/mintzic">
<img src="https://avatars.githubusercontent.com/u/139955727?v=4" width="100px;" alt="mintzic Profile Picture"/><br>
<sub>
<b>mintzic</b>
</sub>
</a>
</td>

<td align="center">
<a href="https://github.com/Cifuuuu">
<img src="https://avatars.githubusercontent.com/u/148298743?s=88&v=4" width="100px;" alt="Cifuuuu Profile Picture"/><br>
<sub>
<b>Cifuuuu</b>
</sub>
</a>
</td>

<td align="center">
<a href="https://github.com/NeoDiuZ">
<img src="https://avatars.githubusercontent.com/u/149347743?s=88&v=4" width="100px;" alt="NeoDiuZ Profile Picture"/><br>
<sub>
<b>NeoDiuZ</b>
</sub>
</a>
</td>

<td align="center">
<a href="https://github.com/jesslynteo23">
<img src="https://avatars.githubusercontent.com/u/149446612?s=88&v=4" width="100px;" alt="jesslynteo23 Profile Picture"/><br>
<sub>
<b>jesslynteo23</b>
</sub>
</a>
</td>

</tr>
</table>

<h2 id="contribute">📫 Contribute</h2>

Here you will explain how other developers can contribute to your project. For example, explaining how can create their branches, which patterns to follow and how to open an pull request

1. `git clone https://github.com/SP-SOC-KH/authinc-group2.git`
2. `git checkout -b feature/NAME`
3. Follow commit patterns
4. Open a Pull Request explaining the problem solved or feature made, if exists, append screenshot of visual modifications and wait for the review!
