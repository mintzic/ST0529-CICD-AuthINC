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

```
authinc-group2_forked
├─ .git
│  ├─ COMMIT_EDITMSG
│  ├─ FETCH_HEAD
│  ├─ HEAD
│  ├─ ORIG_HEAD
│  ├─ config
│  ├─ description
│  ├─ hooks
│  │  ├─ applypatch-msg.sample
│  │  ├─ commit-msg.sample
│  │  ├─ fsmonitor-watchman.sample
│  │  ├─ post-update.sample
│  │  ├─ pre-applypatch.sample
│  │  ├─ pre-commit.sample
│  │  ├─ pre-merge-commit.sample
│  │  ├─ pre-push.sample
│  │  ├─ pre-rebase.sample
│  │  ├─ pre-receive.sample
│  │  ├─ prepare-commit-msg.sample
│  │  ├─ push-to-checkout.sample
│  │  ├─ sendemail-validate.sample
│  │  └─ update.sample
│  ├─ index
│  ├─ info
│  │  └─ exclude
│  ├─ objects
│  │  ├─ 00
│  │  │  ├─ 2c9c42e8e4f919f94f9e9376d563f7d65c9083
│  │  │  ├─ 74a849e6a877fb7e8b138d734e08cac2b2e9df
│  │  │  ├─ 7ef5c4f05c19b51d58ef70092cb269ab8e0567
│  │  │  └─ d58351da8e031e51ac7883ae0b811ff8b90d17
│  │  ├─ 01
│  │  │  └─ c038543cfbc3f6767d4b042a6b846183ba2f80
│  │  ├─ 03
│  │  │  └─ 8a422b9cad775d47dbdf78ca1a1a2c39c1dbca
│  │  ├─ 04
│  │  │  ├─ 77759bc2c4c37bf19177739fc820c4435bca2e
│  │  │  ├─ 9c0e3e96b4b43e75829a5d66bbbb2c4f81ff19
│  │  │  └─ c606034c31b455f27ec5217f46e8ff04e4972a
│  │  ├─ 05
│  │  │  ├─ 1f37c30301fd09194e963c4aa279249eb185a3
│  │  │  └─ 859b2f657097794d33c3ce1fae92dd39a9b5f5
│  │  ├─ 06
│  │  │  └─ 07ab55dcdea02b1a796645324e4f23ee289136
│  │  ├─ 07
│  │  │  ├─ 66adeb7d411debdd7c517fbfcf42f8ca1a1537
│  │  │  ├─ a433f46609f0f3aea474f28c1c295b8663259a
│  │  │  ├─ cd9a1b9474b92e9296436da12f413d1c1bc0b3
│  │  │  └─ dcfe457d8f52e4d906965130d6e18140d43b86
│  │  ├─ 08
│  │  │  └─ 9a439312050625ef0a959853be0baf3102d45d
│  │  ├─ 09
│  │  │  ├─ 55d29b939117815e3a2e4760106331ee759ec9
│  │  │  └─ 8dff0b4a9e855de641b21f5c8e9392d5418b30
│  │  ├─ 0a
│  │  │  └─ 27556b27cfc7b9cf3147f3465b601bcbc33fef
│  │  ├─ 0b
│  │  │  └─ 3889b7d2381139e60c1ea3558d41ffafa2ebbe
│  │  ├─ 0d
│  │  │  ├─ 461951155c40e55ba1eda28d1a22471fbc0399
│  │  │  └─ 8878658e7f66c230b4b69902a43dca2d962f9a
│  │  ├─ 10
│  │  │  └─ 6cf82b327d1fdcdcbd467fc546d4914d2ba797
│  │  ├─ 11
│  │  │  ├─ 17ec13613af836b7a68681d91e582ead23d883
│  │  │  ├─ 330d8bd2dcebdf888c0f3eca56075f945d7afc
│  │  │  └─ 5f62a738074f2a96f17bcb543526f6c761b563
│  │  ├─ 12
│  │  │  ├─ 3b688552457f730f9801ec55f58607c5c0b343
│  │  │  ├─ 9b20c4f0bf99598327fd353dcad350fa185992
│  │  │  ├─ b7e02b28d115a43ac77d4caa0a70020fa63ed3
│  │  │  └─ e9750a9c594a721165994fab9c41bc04abf82c
│  │  ├─ 14
│  │  │  ├─ 1747b88176b8f9095587f68f6a6c848125ac64
│  │  │  ├─ 5bc3123e52d90c4bdd6f7a192230768e7e29a6
│  │  │  └─ 5dca43363f889dad5cdd9d9f4f069c2c136754
│  │  ├─ 15
│  │  │  └─ b49f016c38b3ce409900800f20d7411e64ecc2
│  │  ├─ 16
│  │  │  ├─ d610879cbafa50321290ad673b73ef936538b6
│  │  │  └─ ff8edecdf18f3efac47b6606b15e3066357441
│  │  ├─ 17
│  │  │  ├─ 3f27bdd998743ff24ba92dc6b6c168e5d42f5a
│  │  │  ├─ c42c51cabb4d4ea27a1618f81611358761bd12
│  │  │  └─ ebff0966ee0952989c464fde594863145dcf60
│  │  ├─ 1a
│  │  │  └─ 1d9632d7458db03666e6d982d13d4d57a0a57c
│  │  ├─ 1c
│  │  │  ├─ 837818edfd858e474618307f97b0fcd54ef8e7
│  │  │  ├─ c57ecbb918a8f94c3df06e9df4459f36e7d33b
│  │  │  └─ d1ec08ce2eee53abb81b9dd371da2ee4b08a35
│  │  ├─ 1d
│  │  │  ├─ 19930e67681618f61260b3a898f3eed1fc2bd2
│  │  │  └─ d3a5f8414770ec0cdf7a14412b02b965896d5a
│  │  ├─ 20
│  │  │  ├─ 64478d91228e31e99814d90c5a09bbe2fa35d5
│  │  │  └─ b0e2fc4cc46370e9ed42125edef30fe2a78937
│  │  ├─ 21
│  │  │  ├─ 1e9a06fd2e1a7bc45b317442d322bcdaaef4da
│  │  │  ├─ 3331dcf232cb76ec31bf9568fa6fd6a9f64367
│  │  │  └─ 67b3eba57cd2219a2020f2f2036e55faac1b8b
│  │  ├─ 22
│  │  │  └─ 61a30232afbf2a4bf2b46d0f3d326cd00b986a
│  │  ├─ 23
│  │  │  └─ 8809bca195688bcece3aa9ecce9f46db6bdbb6
│  │  ├─ 24
│  │  │  ├─ 78c57e6131623e74f2dfa6db942f3fe0815c68
│  │  │  ├─ ce5ccf7078edb46ae164bfafd697d483506c21
│  │  │  └─ dbbca94d247ff59f2ba4b87051f5479e5cfc98
│  │  ├─ 26
│  │  │  ├─ c1940c478f63430c4b8c1fdf01b32ac6a6292b
│  │  │  ├─ c7db3599fcddc367336884c327e152466ca5e7
│  │  │  └─ d154e492630be6117e68a3a66891926bc7a4ff
│  │  ├─ 27
│  │  │  ├─ 72f0f27656716293e5a8c44717354deda9766d
│  │  │  ├─ 9319bf318ffb77f675ed624a37b462379cebd0
│  │  │  └─ b6d3aa764ea99f106295632d79f623291295c5
│  │  ├─ 28
│  │  │  ├─ 1838826a42816468aedd94bac83148559e13f0
│  │  │  ├─ 48d7776e975c9e72095f7b9f3a588d8e121822
│  │  │  └─ 8f67833c8f2055ce625f25b449d7ba257bab23
│  │  ├─ 2c
│  │  │  ├─ 48462cdffd5de8ae33a15577ecb7d50632f477
│  │  │  └─ 688ab397e5b9458249c8c65aaaf9e4858ae622
│  │  ├─ 2d
│  │  │  ├─ 1b52501cd72af7a125e291761dad5dbc478f03
│  │  │  └─ de2798e2221cdf4f0c85b2beac611015e6c163
│  │  ├─ 2e
│  │  │  └─ 348d4bebd7b9c1606c0d10f243905c37b17cc1
│  │  ├─ 2f
│  │  │  ├─ 1cdc81ab56cc8af11bbb33363eed6a58dda3d1
│  │  │  └─ f2082fd6a19bc49e46215d7f9391fdcf886bb8
│  │  ├─ 30
│  │  │  ├─ 6aae4a7ce7ed3c70326ac1c2fca5b2172eba49
│  │  │  └─ 76fa370560d9051f75686a1d927416ac94dcbe
│  │  ├─ 31
│  │  │  └─ 84d149226ab9071ca4a45d861586e8ccdcfae7
│  │  ├─ 32
│  │  │  └─ 3c7f1c1e593aab3318e38dc72c1cf63edd930d
│  │  ├─ 33
│  │  │  ├─ 33cd5eb58fcb4ad721f673fd0b52fdbaad696b
│  │  │  └─ 4eb17fc207a7ccb93702ed0a8a17fcf4dc34e2
│  │  ├─ 36
│  │  │  └─ 095979c40fcb7534c0559a9f866818bddf6bc4
│  │  ├─ 37
│  │  │  └─ ed63488fdfe1f261ceb4e68c4371c47d99a058
│  │  ├─ 38
│  │  │  ├─ 636a4c2a062888ea42fe29f75365c9d15ac650
│  │  │  ├─ 70de5f373b0d903f8ef5c37e7ef065ca81abbd
│  │  │  ├─ d899947da90cd814ff135f953ad3c506d8eff9
│  │  │  └─ de757ccaf86a0fcf3afda361b44216c5007c52
│  │  ├─ 39
│  │  │  └─ 7dc80c783feb420e94254dc61bceae1ef0b77c
│  │  ├─ 3a
│  │  │  └─ 5a76cbeefc05f0b3a0bd8907012d2a06081f65
│  │  ├─ 3b
│  │  │  ├─ 3c378823a49b85d47e2706947f49cc4b2ec66d
│  │  │  ├─ 47364a5dd31903e36302c7d1cc54c0339afb90
│  │  │  └─ 99f9ac24edbacee80ad0df1861cd2d391f7ae9
│  │  ├─ 3c
│  │  │  ├─ 4d51324d314486e084b02570e420bd83bc49dd
│  │  │  └─ f72c9e299148b756b61eeb02d05d46aed14a17
│  │  ├─ 3d
│  │  │  └─ 3ca55acc5ae67fc36d003324ed7d5bbe65f8ec
│  │  ├─ 3e
│  │  │  └─ 075b7437f62220d388f26b38ea79e3447b5e20
│  │  ├─ 44
│  │  │  └─ 3b5c260399c7264fb46a0014539c48118d3cf1
│  │  ├─ 45
│  │  │  ├─ 51d2245025e797ec75acd3bd48ac19d68e6c16
│  │  │  └─ afc06f4c8e83d3ecb0c613050e839eb0bdce60
│  │  ├─ 46
│  │  │  ├─ 0fc34916897e418ff0b5a99452d6e608f4e06b
│  │  │  └─ 73afd4ca95b5ca9e481f7f3feb190298e94c90
│  │  ├─ 48
│  │  │  └─ db57e888041e11fd31e68a246d54499eb5c430
│  │  ├─ 4a
│  │  │  ├─ 489ea847299129369c859f6adaba9aaa7f6da4
│  │  │  └─ e76a8ba178a43799e995d862701eef429e48f8
│  │  ├─ 4b
│  │  │  └─ 66d0649dd218f60a82f3a226a37d299fc04954
│  │  ├─ 4d
│  │  │  ├─ 3afea7422e22ee8b633882a58460d01893545b
│  │  │  └─ c5a1a0dde848255b198758cf13d337d0fb3bdf
│  │  ├─ 4e
│  │  │  └─ 4de69d556b6f9f9ad9ba820ba351a7f4d2558c
│  │  ├─ 54
│  │  │  ├─ 0bfe58a5e0e698cb8e63e5a746bbe7ae15c030
│  │  │  └─ 4e4a9a2f78d0ff7f3b81140ff4a4dd774a6ddf
│  │  ├─ 57
│  │  │  ├─ 6208ceee1dd8766d01dfd9a015ce81fa5d50f3
│  │  │  ├─ 83bc8865462390cbe3b6ac77980d6397882806
│  │  │  ├─ 9151b62e83584a0cf7ea7c543de4c67ef49afb
│  │  │  ├─ bc1619dd5f550cfb0df75c2eb9468710a44014
│  │  │  └─ e48c474269453d0dc5dd553142923b7b4d44bd
│  │  ├─ 58
│  │  │  ├─ 1b108ffa8fa272437574656aeb62892fb8901e
│  │  │  ├─ c88e49ae4ee07a23aae23481326d92d0c41e17
│  │  │  └─ caa2d334c685d80371f9923575a1818f4d9c2e
│  │  ├─ 5a
│  │  │  ├─ 4eb03b58b8836d2999efdc01b7b688dfa9f4c4
│  │  │  ├─ c49864faae570e44286df84faa3b1f149b2d1e
│  │  │  └─ cef93628768f673b13c3b9b0a530743657fca1
│  │  ├─ 5b
│  │  │  ├─ 8127a5f133fd329a5786bace62fd74980f80e2
│  │  │  └─ a6a520995627e3ada30d7b68f07f009718cf03
│  │  ├─ 5e
│  │  │  ├─ 90d89e64c57f37236f8a359fd57183b70a6994
│  │  │  └─ c9e22cd224b79a67dca92f97fe7833709dfe15
│  │  ├─ 5f
│  │  │  └─ ca3f84bc7b9240b2963858fe2f32f7c515a8d4
│  │  ├─ 60
│  │  │  └─ 6e9cda799fcc5a61ce8d10d50d06a195292fc9
│  │  ├─ 61
│  │  │  ├─ a90fdf3617aa5e8d48908a7d9dd88ba8ec331f
│  │  │  └─ ce56051c40a82d036506e7e8f72d83b9b01d9e
│  │  ├─ 62
│  │  │  ├─ 347d4883b504e9c554521ab0ddeea5850cd564
│  │  │  ├─ 62c538461aebf3d48ccb198fc798f2e0b50010
│  │  │  └─ bc0552067d68ea5ccfb0ea695185b459728edd
│  │  ├─ 63
│  │  │  ├─ a943a7b0640416130f7862a8726d4b6f4b3477
│  │  │  └─ c144b8a6ffcce3756d25b598dcb8e898c0ff3c
│  │  ├─ 64
│  │  │  ├─ 27c097aafcb3dacb0b654b90c6dcb65d625ff1
│  │  │  └─ 6efbfe037ecdc1e59916f28369b7bdc1b51d00
│  │  ├─ 67
│  │  │  └─ c14c9f1d6de570a4d43e687ef2566641c293fd
│  │  ├─ 68
│  │  │  └─ da1e412c8b6cb0943c31fd08937af4b2207865
│  │  ├─ 6b
│  │  │  └─ 147468b6135ce7f41e03064afab18c23f58196
│  │  ├─ 6c
│  │  │  ├─ 042553b5c80decb60e050d8a033be659a82076
│  │  │  ├─ 53d490647564791170a6d7047bd353363bc9ba
│  │  │  └─ 5cc8017f784d5976987e129f912406a9ae85c9
│  │  ├─ 6d
│  │  │  └─ 11eef640ab49ac1bf308ce778f37934a25a832
│  │  ├─ 6e
│  │  │  ├─ 03dc8c460ae8a28d0a995953a5fda9b8c84b57
│  │  │  ├─ 549dd43714bb71303d234f8205fc001abde588
│  │  │  └─ c89d71e0e035fccd9af1dec225b8ac69ba290f
│  │  ├─ 6f
│  │  │  └─ bb01d0244ae92bce2dd114ed4630048aad5045
│  │  ├─ 71
│  │  │  └─ dd847393aab516b958edbd9bba55603aa5e3d2
│  │  ├─ 72
│  │  │  ├─ 4e199f4f4f78fb2440cb536c399f8ff56b161a
│  │  │  └─ 8bf8bc1ca89bc5122b87ea36a0d2a69cf8928a
│  │  ├─ 73
│  │  │  └─ 9712a87d51c27cde56526c561ff1f88c998a5d
│  │  ├─ 75
│  │  │  ├─ 4d05cf94795b9f74572b05320499915aaa8471
│  │  │  └─ cc7b50c17b8d8b2d760864058aeccec7d1b98a
│  │  ├─ 76
│  │  │  └─ 764fa4ceb19d92324c3017600838d00128bb23
│  │  ├─ 77
│  │  │  ├─ 34af900f9d465b15a1931ee66b1cb5422905a3
│  │  │  ├─ a1d7d8febd03ab48565cd91664374717ac6a7e
│  │  │  ├─ ae6c57ee514b015d2475b8404f83299d139f8e
│  │  │  └─ e50583a00daa93ad85c6e2e874d5e2e4dbdcaa
│  │  ├─ 78
│  │  │  └─ ceab21e4f3f1e01735a4018f78f82aa3e6d6d1
│  │  ├─ 7b
│  │  │  ├─ 6d965549f364e6bef2c7c1240d02d414f6c8be
│  │  │  └─ a441468251c9a0470b388da9620b19a3f49a91
│  │  ├─ 7e
│  │  │  ├─ 47dd61bdcbc41e59c2babbac0bdb34c8006408
│  │  │  ├─ a3802eb8d8dd3c8f3ceb64d8ac74f7835b337c
│  │  │  └─ e59285c038cccdfcb11e01ab5168dd4ebcecef
│  │  ├─ 7f
│  │  │  ├─ 34381cece2ffed7d8709b9c520a31b91ccf148
│  │  │  ├─ 38906ae91b50706d61fc932937e453d9435825
│  │  │  └─ 984f5fc9b527fdf3e2431f0645bdf2d16a6318
│  │  ├─ 82
│  │  │  ├─ 219e53218c40e229c9e25d65adf81adfb6ef88
│  │  │  ├─ 33b99350490e89946f76341d8c4713f5ab6709
│  │  │  ├─ 42e4a10b18653dc249b0ec4d520650b3134435
│  │  │  ├─ 97ed58a884aade93d747d4e4cf5f8381e66af2
│  │  │  └─ a0a7e6b508c145fa7ed539f501c73291eb975e
│  │  ├─ 83
│  │  │  └─ 33ca1b6dcc2a8ad49a83cdb52015fbdfb3476f
│  │  ├─ 84
│  │  │  └─ a94772594255a860166073a44affa60d491fdd
│  │  ├─ 85
│  │  │  ├─ 6d828054391c4947b22fb51e1d5b82039ed073
│  │  │  └─ dada590424923374e5ae36d3a0382a1d217ed9
│  │  ├─ 87
│  │  │  ├─ ae786cc3a4a8a4b7fe8e88ff91a2652cf5483b
│  │  │  └─ c93096964d09ba05eaa3ef427ccc2bab2dbcc1
│  │  ├─ 88
│  │  │  ├─ 21f681fc432b65d03830bbcdd3511af9eb13d8
│  │  │  ├─ 754fff98ca3832926658f614167d5dbc33e2b6
│  │  │  └─ 8a6d49fd59498e5d52df8ab7b6c5455ed7d6f3
│  │  ├─ 89
│  │  │  ├─ 4e4c1c7af33ca9e1d0e4b3b0db757296271d6a
│  │  │  └─ 80aadb4fc0414893f914524ab77660345776f7
│  │  ├─ 8b
│  │  │  └─ 131a475c97ef0a629ba4931e088081c81be6ed
│  │  ├─ 8c
│  │  │  ├─ 2e4c88dacdec1f78bacdf4deb93614d01a256b
│  │  │  ├─ 51a4e1a6db8266798ee8b2d82449f84d764795
│  │  │  └─ b445ca58b2510a2a012ecd76d5a237607ba0f7
│  │  ├─ 8f
│  │  │  └─ 6a0280e0bfb78596b440e826e2f095603468e4
│  │  ├─ 90
│  │  │  └─ 8f699b2cc3c1d60aa1738e3e9d068d80315334
│  │  ├─ 91
│  │  │  ├─ 122e32fac7c78726b2fe112779508f6c02a61d
│  │  │  └─ cd7049bf2c921b35c2897b81872b3557b1bb2d
│  │  ├─ 92
│  │  │  └─ 7b5d60ef01cb9654f74759ba19afb941c2e92b
│  │  ├─ 93
│  │  │  └─ 8c52c06c11101a46d785ad5b312dc6d29c5c15
│  │  ├─ 94
│  │  │  └─ 4ac0134f25776e122af1850125d0c0add8827d
│  │  ├─ 95
│  │  │  ├─ a93eed6741e2c55ce2db9387b4f7e7ddbaf012
│  │  │  └─ be3b0f06b42f74de5208e5a346a923ecabeb53
│  │  ├─ 98
│  │  │  ├─ 0113971ad768a4915c7628d839b2f30f6a6f7e
│  │  │  ├─ 2c1bf97d0cb35294aa40f7dbb883273fdd15de
│  │  │  ├─ c7c4e859f8d6a8ac3fee1adfb1db69f2529dc9
│  │  │  └─ f4b8abf314ad0dce0e513b9f7e2b13ad822953
│  │  ├─ 99
│  │  │  ├─ 78bf3ddb571772a92fe0198441bcfdea1638d3
│  │  │  └─ b0196024d46f52d7068febb444c4cee26b1fc9
│  │  ├─ 9b
│  │  │  ├─ 71df58d868fe957352d3ea8000989ab1ef5f33
│  │  │  └─ c498d95b8e8793e035c0c572e91701730aa71d
│  │  ├─ 9d
│  │  │  └─ 3dfbd7e7ed9a400a1a293fe2091d808cdafc41
│  │  ├─ 9f
│  │  │  └─ aee8ae96c02846e549ee2f9c60ac24fd704a64
│  │  ├─ a0
│  │  │  └─ 01adf169a80a1e041670c8f91f3fa9937134f0
│  │  ├─ a1
│  │  │  ├─ 93af252d47a9d2f5a30e042e7ee8aab67a140b
│  │  │  └─ d72028ff173365cd37490884cc22aa4d34d1e6
│  │  ├─ a4
│  │  │  ├─ 155cd5aa9f46d18086124c6474885a4adc3caf
│  │  │  ├─ 32c46536b8bbe3cc220605aed5f3711837e02f
│  │  │  ├─ 701b5f02887da84ed5f3871e960dbe4ecf2642
│  │  │  ├─ a3f7f7238c8166aff7ee5d6f0673102895eb64
│  │  │  └─ d6a450b7866a1d561d0028b1657f7f9506d8ea
│  │  ├─ a5
│  │  │  └─ bfc83fb2292b212a85f5fe9d8147e9d6b209d7
│  │  ├─ a6
│  │  │  └─ 66d2ef20348ddceed6675ca0738ff4f31be1a9
│  │  ├─ a7
│  │  │  └─ 2e2a931c8c6a8855272bcd909d9493a377cf11
│  │  ├─ a8
│  │  │  └─ c227795d33633e02a73c4649308276e22d7980
│  │  ├─ a9
│  │  │  └─ 1aa90f2e2cc58d084e5f2bd402be8386b0c009
│  │  ├─ ab
│  │  │  └─ a254c8c1549627de7605de1cade26b325a1cc4
│  │  ├─ ac
│  │  │  └─ 95c8335ced2ce1975da32874af13e222e31b3a
│  │  ├─ ad
│  │  │  └─ cf94d123d5c2276b8aa93acc5ae3bf7fb0dea4
│  │  ├─ ae
│  │  │  └─ b442b07b23b149d6558cc46a89dc80d43ec836
│  │  ├─ af
│  │  │  └─ adc553b7cb5fe05e0aded0719263074181e37a
│  │  ├─ b0
│  │  │  └─ 5e20adc997727a4afe9192ad87f9adf8d110db
│  │  ├─ b1
│  │  │  ├─ 0406e8987f206578ad632dbb9fade24afa00af
│  │  │  ├─ 548e4000718858f929f5218095aed7c0641f1b
│  │  │  ├─ 7f8dd35ba4e957880aaad9ac20a64ee454f334
│  │  │  ├─ c340932a1b94c42b073c9433314024ddb952c7
│  │  │  └─ c6cc66d05199d1b2bf358c09fbc6a8af387fc1
│  │  ├─ b2
│  │  │  └─ 2ebaf6205b043a94f2cfcd1d322a554abfa80a
│  │  ├─ b3
│  │  │  ├─ 706188b1d28ff50bc26db941c338fcbde1c6e7
│  │  │  ├─ b6d19f5bbabd40e9be0ebd56cadba73615d8d5
│  │  │  └─ fc68ed0af37986f9599d26d6ed159a4716d264
│  │  ├─ b4
│  │  │  └─ ba5df63f1499e1141d64c923504104eb92bfae
│  │  ├─ b5
│  │  │  ├─ 424087beed0b23e896900ab5d081f20c7ad839
│  │  │  ├─ 6f3a76dd20b3e7b5ef07dde6ca7457169f8def
│  │  │  └─ c3f6bff7f54ed9eed2fbe33d7fba89797bdc14
│  │  ├─ b6
│  │  │  ├─ 7d1f2b601d61a96176583b0ee09119c8609348
│  │  │  └─ e9737e04feb8a52c4bc0b8d0ce6f17d47cca10
│  │  ├─ b8
│  │  │  └─ 81e9047f56639a20ccae61694361ad78ec6384
│  │  ├─ b9
│  │  │  └─ 94d415691ab731b0fafbd1fe4a7915bbc4281b
│  │  ├─ ba
│  │  │  └─ ea7c9626c49bdf76238572b2710e5b7e20a6c3
│  │  ├─ bc
│  │  │  └─ 145dab2a59ed657844fb1f0bfb47ad840ba607
│  │  ├─ bd
│  │  │  ├─ 3b8ddaa23ebaf0d0726fd58980009f10ac6e89
│  │  │  └─ a2cfc58f07b45cbbf5ebef5ef0372418bed3cb
│  │  ├─ be
│  │  │  └─ 79b939c3812f76590d61c7130ddb1edb1aa988
│  │  ├─ c0
│  │  │  └─ 35bc866e1fd429ea349fe53f55ee272eabd59a
│  │  ├─ c2
│  │  │  └─ d926e9cb74dbdbfaa14e43ceb37eeb49356176
│  │  ├─ c4
│  │  │  ├─ 43edefff2b5a9f86a5ddd7f59a94ebfdd497ac
│  │  │  ├─ a9f970e886050a311045876463a98cba9228c3
│  │  │  └─ d6463dba5e444210a72ae03bc3377a25a6f2b1
│  │  ├─ c6
│  │  │  └─ fe92d2caf6903926a22e8201d1652332bf818f
│  │  ├─ c7
│  │  │  └─ cceae633ec1762b8a1da1efb11a31be73e2221
│  │  ├─ c8
│  │  │  ├─ 595985018d607b71fba133d28fa9beec38261c
│  │  │  └─ bf5487fae19664330c3c9fa699d4780b794360
│  │  ├─ c9
│  │  │  └─ af087b99e1eef074e97884338576fc9c2d048c
│  │  ├─ ca
│  │  │  └─ c8e211b5dce214c3c53a09435928e0af24875d
│  │  ├─ cb
│  │  │  ├─ 38f239cc5e18ea70fe6a5babe8f5504b939df1
│  │  │  └─ 9e7fa3cc46a0e34c77d9f2d951dc010709c7d4
│  │  ├─ d1
│  │  │  ├─ 2e4c200fa9fbdf19eacb50de46eb0a8b052b83
│  │  │  ├─ b20a2950725a61cda76d8ed19cba85835db280
│  │  │  └─ c292c9e933b86a65a91ccb36d88924e7e9fd55
│  │  ├─ d2
│  │  │  └─ 78caeb01bca992b0aa6e02ffbbe832b200b35b
│  │  ├─ d3
│  │  │  ├─ 06cd7b7216b9474b250d168701ae1a01bf89be
│  │  │  ├─ 08f04ebe2436a0cd37ca2e61d04f3d382e2b2c
│  │  │  ├─ 0957cd04127b84c4f15e533eb424875bf77f59
│  │  │  ├─ 3af02ebc6f11cc67846cde7645d79c92b1ac4b
│  │  │  └─ 75d8361c64ad9a6fc2aca505e32dc485e1764d
│  │  ├─ d4
│  │  │  ├─ cb4642b26a4c40bf21c71f18b44433248bb13d
│  │  │  └─ eee887c1e272acb1c297364364771bb214edcd
│  │  ├─ d6
│  │  │  ├─ 171989d2360770514d66a40fbf90534b8eadaa
│  │  │  ├─ 4b412e11b375b6c6c5bc929ffaf8e0af746b87
│  │  │  └─ ff2197aa964ca499d9a95df3c06f10f8033ba2
│  │  ├─ d7
│  │  │  └─ 00dd398d0b31f5364a71185e44be8e17e2d46f
│  │  ├─ d8
│  │  │  ├─ bf6ac5bdfea212227cf3b8a0a97fe5bacee2e7
│  │  │  └─ fced4b1dc46398efd8a2304bd122aa29759ff0
│  │  ├─ d9
│  │  │  ├─ 6ff6c8a18922db2ee58a0ca32b93023844ddaf
│  │  │  └─ b150ede8221b702e95e2879f8ce715f3a5cccb
│  │  ├─ da
│  │  │  └─ a9ff8598ce58a6c73cba311685f7d3d87031d5
│  │  ├─ dc
│  │  │  ├─ ad48a5c21eefc9816bd22304302a17d177e761
│  │  │  └─ c0e94e93ac1a74e87f9d37dc04435ed92f9998
│  │  ├─ de
│  │  │  └─ 72fee50925175e6fdd4410258058e5b5fd05b7
│  │  ├─ df
│  │  │  ├─ 8887355de88861d45da4003e231114a51992c1
│  │  │  ├─ b70782e67c3242f12e633968bbc991a593e671
│  │  │  └─ f16edf01778fce78bb73758a065a029f3091a3
│  │  ├─ e3
│  │  │  ├─ 6b5bdb44a25866d5d229de934b895a98e4694d
│  │  │  └─ f64f89da30477279637b7f4bba487ea78aed7c
│  │  ├─ e4
│  │  │  └─ 61513f5d693bfa57ea578afecaefd3551f6000
│  │  ├─ e5
│  │  │  ├─ 1dca61c6c22b15c15a7dc4aa3d4320a6a97039
│  │  │  └─ 7976d7897b3495233c35418c49a1908f731f31
│  │  ├─ e7
│  │  │  ├─ 37d3db5647109aca7c154d16866a5df707dd75
│  │  │  └─ b0ec778191db4a322c9fc7c53e5cc3cbae996e
│  │  ├─ e8
│  │  │  └─ eebd432a17729c776dc45e294c6a9a30ec4bdf
│  │  ├─ ea
│  │  │  └─ db453f6bd961e2cc09cc3a08d8804b6b8028b9
│  │  ├─ eb
│  │  │  └─ ce7a8793837192eaef1c3c5ca2cf6f5067208d
│  │  ├─ ec
│  │  │  ├─ 4fbfabcc70dadda5b2a93b8b95ef5e4ca1494e
│  │  │  └─ 5cea7ea019538b441d3f51e74357f6c14ec89d
│  │  ├─ ed
│  │  │  ├─ 148f4df0533a0fbec791e58805b9000bc2d6ef
│  │  │  └─ faf3e520be8dbde226a9ad69dc348680355cc8
│  │  ├─ ee
│  │  │  ├─ 2bb9326fa90c287cb2327a98922094808f976d
│  │  │  ├─ 4b75e26d6686bd928959187c6012089d15d103
│  │  │  └─ 80c8ac1d1a43c14bf3023e687d9f90929e763a
│  │  ├─ f2
│  │  │  └─ 8b6d852619f82ecbbd777a09e9f9021f1e03c0
│  │  ├─ f3
│  │  │  └─ 1cc2625d2ed08454b8e2b80e90e065615c9f11
│  │  ├─ f4
│  │  │  └─ c67e8f993d23bc09aa8c0dd5d963def20c2a68
│  │  ├─ f6
│  │  │  └─ ff351c376bd1804d62d35f4edd98bbf1ecf7ca
│  │  ├─ f7
│  │  │  ├─ 795a471913031372caa698ed587ff947f8d3ee
│  │  │  ├─ 7bfbc2c1758be540ed5d9dcb59f2a2093d7761
│  │  │  └─ f2db2692811bc5e088395b3ac4faba04b97e2d
│  │  ├─ f8
│  │  │  ├─ 8df82ac862e611137aebead9e61895d9c1747a
│  │  │  └─ bdbc09f6150a39fcac4780acfa8529344dffc3
│  │  ├─ f9
│  │  │  ├─ 03c2de3be4a6c9699274e32cb059c9e16626b2
│  │  │  └─ 7dcfc215c6ac0b57b27fbafa0692c6180974ee
│  │  ├─ fa
│  │  │  └─ dc8a58b9802eb8fdb6b488453f9ace8626d148
│  │  ├─ fb
│  │  │  └─ 347160a18d692efabb92b1257d26e5ec247dd2
│  │  ├─ fc
│  │  │  └─ ec248196b4fbf72d71afa86779079fe65b2ff4
│  │  ├─ fd
│  │  │  └─ cedc77fc29f8acb717cc0ff38307fafc87258d
│  │  ├─ fe
│  │  │  └─ d2e1ee3b65cad1a8236e32852fd4f5fb061d61
│  │  ├─ ff
│  │  │  └─ 6654451180ce51d7ba32a443bc316ff3f13dc2
│  │  ├─ info
│  │  └─ pack
│  │     ├─ pack-5c2483096579cde379319124da8a86d433c7c77a.idx
│  │     ├─ pack-5c2483096579cde379319124da8a86d433c7c77a.pack
│  │     ├─ pack-5c2483096579cde379319124da8a86d433c7c77a.rev
│  │     ├─ pack-77079e04ee25626c4b3dc5a6c62a308e3dcbe0a5.idx
│  │     ├─ pack-77079e04ee25626c4b3dc5a6c62a308e3dcbe0a5.pack
│  │     ├─ pack-77079e04ee25626c4b3dc5a6c62a308e3dcbe0a5.rev
│  │     ├─ pack-cefe2cf00ec83684b7c9c957aeab141c4777662f.idx
│  │     ├─ pack-cefe2cf00ec83684b7c9c957aeab141c4777662f.pack
│  │     └─ pack-cefe2cf00ec83684b7c9c957aeab141c4777662f.rev
│  ├─ packed-refs
│  └─ refs
│     ├─ heads
│     │  ├─ cifu
│     │  ├─ dev
│     │  ├─ main
│     │  └─ nyan
│     ├─ remotes
│     │  └─ origin
│     │     ├─ HEAD
│     │     ├─ cifu
│     │     ├─ dev
│     │     ├─ j
│     │     ├─ main
│     │     ├─ min
│     │     └─ nyan
│     ├─ stash
│     └─ tags
├─ .github
│  └─ workflows
│     ├─ azure-dev-group2.yml
│     └─ azure-prod-group2.yml
├─ .gitignore
├─ README.Docker.md
├─ README.md
├─ client
│  ├─ .dockerignore
│  ├─ .github
│  │  └─ workflows
│  │     └─ playwright.yml
│  ├─ .gitignore
│  ├─ Dockerfile
│  ├─ README.md
│  ├─ components.json
│  ├─ eslint.config.js
│  ├─ index.html
│  ├─ jsconfig.json
│  ├─ package-lock.json
│  ├─ package.json
│  ├─ playwright.config.js
│  ├─ playwright.config.ts
│  ├─ postcss.config.js
│  ├─ public
│  │  └─ vite.svg
│  ├─ src
│  │  ├─ App.jsx
│  │  ├─ Common
│  │  │  ├─ ChatSupport.jsx
│  │  │  ├─ Components
│  │  │  │  ├─ ChatContainer.jsx
│  │  │  │  ├─ Dropdown.jsx
│  │  │  │  ├─ Notifications.jsx
│  │  │  │  ├─ Pagination.jsx
│  │  │  │  └─ TicketFormModal.jsx
│  │  │  ├─ Navbar.jsx
│  │  │  ├─ languageDropdown.jsx
│  │  │  └─ languages.js
│  │  ├─ assets
│  │  │  ├─ images
│  │  │  │  └─ image.png
│  │  │  └─ react.svg
│  │  ├─ components
│  │  │  ├─ reusable-form.jsx
│  │  │  └─ ui
│  │  │     ├─ DailyTaskChart.jsx
│  │  │     ├─ EmailCanvas.jsx
│  │  │     ├─ EmailDesigner.jsx
│  │  │     ├─ EmailElement.jsx
│  │  │     ├─ EmailProperties.jsx
│  │  │     ├─ EmailToolbar.jsx
│  │  │     ├─ EmailToolbox.jsx
│  │  │     ├─ TaskQueueComponent.jsx
│  │  │     ├─ TaskUseChart.jsx
│  │  │     ├─ TemplateGallery.jsx
│  │  │     ├─ TicketDisplay.jsx
│  │  │     ├─ activityChart.jsx
│  │  │     ├─ button.jsx
│  │  │     ├─ card.jsx
│  │  │     ├─ chart.jsx
│  │  │     ├─ checkbox.jsx
│  │  │     ├─ command.jsx
│  │  │     ├─ dialog.jsx
│  │  │     ├─ displayCard.jsx
│  │  │     ├─ input.jsx
│  │  │     ├─ label.jsx
│  │  │     ├─ popover.jsx
│  │  │     ├─ select.jsx
│  │  │     ├─ switch.jsx
│  │  │     ├─ tabs.jsx
│  │  │     └─ test.jsx
│  │  ├─ i18n.js
│  │  ├─ index.css
│  │  ├─ interceptors
│  │  │  └─ axios.js
│  │  ├─ lib
│  │  │  ├─ utils.js
│  │  │  └─ utils.ts
│  │  ├─ locales
│  │  │  ├─ cn.json
│  │  │  └─ en.json
│  │  ├─ main.jsx
│  │  ├─ pages
│  │  │  ├─ ActivityPage.jsx
│  │  │  ├─ ChatDashboard.jsx
│  │  │  ├─ ClientSideTicket.jsx
│  │  │  ├─ EmailPage.jsx
│  │  │  ├─ Home.jsx
│  │  │  ├─ SupportDashboard.jsx
│  │  │  ├─ TemplateGalleryPage.jsx
│  │  │  ├─ TicketDetails.jsx
│  │  │  ├─ TicketingSupport.jsx
│  │  │  └─ adminPage.jsx
│  │  └─ utils
│  │     └─ emailUtils.js
│  ├─ tailwind.config.js
│  ├─ tests
│  │  ├─ e2e
│  │  │  ├─ charts.spec.js
│  │  │  └─ login.spec.js
│  │  └─ example.spec.ts
│  ├─ tests-examples
│  │  └─ demo-todo-app.spec.ts
│  └─ vite.config.js
├─ compose.yaml
├─ package-lock.json
├─ package.json
├─ scripts
│  └─ merge-reports.js
├─ server
│  ├─ .dockerignore
│  ├─ .eslintignore
│  ├─ .github
│  │  └─ workflows
│  │     └─ playwright.yml
│  ├─ .gitignore
│  ├─ .prettierignore
│  ├─ .prettierrc
│  ├─ Dockerfile
│  ├─ eslint.config.mjs
│  ├─ jest.config.js
│  ├─ package-lock.json
│  ├─ package.json
│  ├─ prisma
│  │  ├─ generate.js
│  │  └─ schema.prisma
│  ├─ scripts
│  │  ├─ deploy-sql.js
│  │  └─ dummydata.js
│  ├─ server.js
│  ├─ sql
│  │  ├─ functions
│  │  │  └─ check_user_permission.sql
│  │  └─ storedprocedures
│  │     ├─ create_notification_category.sql
│  │     ├─ create_notification_type.sql
│  │     ├─ create_notification_user_site.sql
│  │     ├─ create_support_chat.sql
│  │     ├─ create_task.sql
│  │     ├─ create_task_queue.sql
│  │     ├─ delete_notification.sql
│  │     ├─ delete_notification_category.sql
│  │     ├─ delete_notification_type.sql
│  │     ├─ delete_task.sql
│  │     ├─ log_creation.sql
│  │     ├─ log_deletion.sql
│  │     ├─ log_modification.sql
│  │     └─ log_request.sql
│  ├─ src
│  │  ├─ Logger.js
│  │  ├─ app.js
│  │  ├─ controllers
│  │  │  ├─ chatController.js
│  │  │  ├─ fileController.js
│  │  │  ├─ mailController.js
│  │  │  ├─ notificationController.js
│  │  │  ├─ roleController.js
│  │  │  ├─ statisticsController.js
│  │  │  ├─ taskController.js
│  │  │  ├─ ticketController.js
│  │  │  └─ userSessionController.js
│  │  ├─ core
│  │  │  └─ ticketCore.js
│  │  ├─ handlers
│  │  │  ├─ chatHandlers.js
│  │  │  └─ ticketHandlers.js
│  │  ├─ lib
│  │  │  ├─ check_user_permission.js
│  │  │  ├─ cr_status.js
│  │  │  ├─ decryptData.js
│  │  │  ├─ recursiveFetch.js
│  │  │  ├─ uuidGen.js
│  │  │  ├─ ws_events.js
│  │  │  └─ ws_helpers.js
│  │  ├─ middleware
│  │  │  ├─ jwtMiddleware.js
│  │  │  ├─ logRequestMiddleware.js
│  │  │  └─ siteMiddleware.js
│  │  ├─ models
│  │  │  ├─ chatModel.js
│  │  │  ├─ notification.js
│  │  │  ├─ prisma.js
│  │  │  ├─ roleModel.js
│  │  │  ├─ statisticsModel.js
│  │  │  ├─ tasks.js
│  │  │  ├─ ticketModel.js
│  │  │  └─ userSessionModel.js
│  │  ├─ routes
│  │  │  ├─ chatRoutes.js
│  │  │  ├─ debugRoutes.js
│  │  │  ├─ fileRoutes.js
│  │  │  ├─ mailRoutes.js
│  │  │  ├─ mainRoutes.js
│  │  │  ├─ notificationRoutes.js
│  │  │  ├─ statisticsRoute.js
│  │  │  ├─ taskRoutes.js
│  │  │  ├─ ticketRoutes.js
│  │  │  └─ userSessionRoutes.js
│  │  ├─ socket.js
│  │  ├─ templates
│  │  │  ├─ alertTemplate
│  │  │  │  ├─ a.html
│  │  │  │  └─ images
│  │  │  │     └─ a.jpg
│  │  │  ├─ inviteTemplate
│  │  │  │  ├─ images
│  │  │  │  │  ├─ image-1.png
│  │  │  │  │  └─ image-2.png
│  │  │  │  └─ invite.html
│  │  │  ├─ notifyTemplate
│  │  │  │  ├─ images
│  │  │  │  │  ├─ authinc.png
│  │  │  │  │  ├─ image-1.png
│  │  │  │  │  ├─ mailll.png
│  │  │  │  │  └─ profile.jpg
│  │  │  │  └─ notify.html
│  │  │  ├─ recoveryEmailTemplate
│  │  │  │  ├─ images
│  │  │  │  │  └─ image-1.png
│  │  │  │  └─ recoveryEmail.html
│  │  │  ├─ resetTemplate
│  │  │  │  ├─ images
│  │  │  │  │  ├─ image-1.png
│  │  │  │  │  └─ image-2.png
│  │  │  │  └─ reset_password.html
│  │  │  └─ verificationTemplate
│  │  │     ├─ images
│  │  │     │  ├─ image-1.png
│  │  │     │  └─ image-2.png
│  │  │     └─ index.html
│  │  └─ workers
│  │     ├─ monitoring
│  │     │  └─ AnalyzeLogins.js
│  │     ├─ runner.js
│  │     └─ tasks
│  │        ├─ task_cron.js
│  │        └─ taskfiles
│  │           ├─ inviteTask.js
│  │           ├─ notificationTask.js
│  │           ├─ recoveryEmailTask.js
│  │           ├─ resetPasswdTask.js
│  │           ├─ sendAlertTask.js
│  │           ├─ sendEmailTask.js
│  │           └─ verificationTask.js
│  └─ tests
│     ├─ controllers
│     │  └─ tickets.test.js
│     └─ tickets.spec.js
└─ test-report.config.js

```