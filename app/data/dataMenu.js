//dataMultilevelMenu.js
//роюоча стара+нова версія меню з ролями

// export const headMenu0 = [
//   {
//     a: "Домашня",
//     link: "/",
//   },
//   {
//     a: "Слова",
//     link: "/words",
//     roles: ["admin", "moderator", "user"], // ❗️ admin і moderator
//   },
//   {
//     a: "RWords",
//     link: "/about_rwords",
//   },

//   {
//     a: "Bідгуки",
//     link: "/feedback",
//   },
//   {
//     a: "Блог",
//     link: "/blog",
//   },
//   {
//     a: "Про мене1",
//     link: "/about",
//   },
//   {
//     a: "Shorts",
//     link: "/shorts",
//   },
// ]
export const headMenu = [
  //   {
  //     id: 1,
  //     title: "Домашня",
  //     url: "/",
  //   },
  {
    id: 2,
    title: "RWords",
    submenu: [
      {
        id: 1,
        title: "Про RWords",
        url: "/about_rwords",
      },
      {
        id: 2,
        title: "Читач текстів",
        url: "/words/reader",
      },
      {
        id: 3,
        title: "Слова по темах і групах",
        url: "/words",
      },
      //   {
      //     id: 3,
      //     title: "Слова/Теми/Групи",
      //     // roles: ["admin", "moderator", "user"], // ❗️ admin і moderator
      //     submenu: [
      //       {
      //         id: 1,
      //         title: "Слова по темах і групах",
      //         url: "/words",
      //       },

      //       {
      //         id: 2,
      //         title: "Теми",
      //         url: "/words/topics",
      //       },
      //       {
      //         id: 3,
      //         title: "Групи тем",
      //         url: "/words/sections",
      //       },
      //     ],
      //   },
      {
        id: 4,
        title: "Правила",
        url: "/rules",
      },
      {
        id: 5,
        title: "Уроки",
        url: "/lessons",
      },
      {
        id: 6,
        title: "Нотатки",
        url: "/notes",
        roles: ["admin", "moderator", "user"],
      },
    ],
  },
  {
    id: 3,
    title: "Медіа",
    submenu: [
      {
        id: 1,
        title: "Галерея зображень і відео",
        url: "/gallery",
      },
      {
        id: 2,
        title: "Каталог зображень і відео",
        roles: ["admin", "moderator", "user"], // ❗️ admin і moderator
        submenu: [
          {
            id: 1,
            title: "Зображень і відео",
            url: "/pictures",
          },
          {
            id: 2,
            title: "Групи",
            url: "/pictures/pictures_sections",
          },
          {
            id: 3,
            title: "Теми ",
            url: "/pictures/pictures_topics",
          },
        ],
      },
      {
        id: 3,
        title: "Shorts",
        url: "/shorts",
        roles: ["admin", "moderator"], // ❗️ admin і moderator
      },
      //   {
      //     id: 2,
      //     title: "Гаталевич",
      //     // roles: ["admin"], // ❗️ Доступ тільки для admin
      //     submenu: [
      //       {
      //         id: 1,
      //         title: "2005р",
      //         // url: "/gatalevich2005",
      //         submenu: [
      //           {
      //             id: 1,
      //             title: "Пейзажі",
      //             // url: "/gatalevich2005",
      //             submenu: [
      //               {
      //                 id: 1,
      //                 title: "Пейзажі",
      //                 // url: "/gatalevich2005",
      //                 submenu: [
      //                   {
      //                     id: 1,
      //                     title: "Пейзажі",
      //                     // url: "/gatalevich2005",
      //                     submenu: [
      //                       {
      //                         id: 1,
      //                         title: "Пейзажі",
      //                         // url: "/gatalevich2005",
      //                         submenu: [
      //                           {
      //                             id: 1,
      //                             title: "Пейзажі",
      //                             url: "/gatalevich2005",
      //                           },
      //                           {
      //                             id: 2,
      //                             title: "Картини",
      //                             url: "/gatalevich2015",
      //                           },
      //                         ],
      //                       },
      //                       {
      //                         id: 2,
      //                         title: "Картини",
      //                         url: "/gatalevich2015",
      //                       },
      //                     ],
      //                   },
      //                   {
      //                     id: 2,
      //                     title: "Картини",
      //                     url: "/gatalevich2015",
      //                   },
      //                 ],
      //               },

      //               {
      //                 id: 2,
      //                 title: "Картини",
      //                 url: "/gatalevich2015",
      //               },
      //             ],
      //           },
      //           {
      //             id: 2,
      //             title: "Картини",
      //             url: "/gatalevich2015",
      //           },
      //         ],
      //       },
      //       {
      //         id: 2,
      //         title: "2015р",
      //         url: "/gatalevich2015",
      //       },
      //     ],
      //   },
      //   {
      //     id: 2,
      //     title: "Манюня",
      //     submenu: [
      //       {
      //         id: 1,
      //         title: "2024р",
      //         roles: ["admin", "moderator", "user"], // ❗️ admin і moderator
      //         url: "/manyunya2024",
      //       },
      //       {
      //         id: 2,
      //         title: "2025р",
      //         roles: ["admin", "moderator", "user"], // ❗️ admin і moderator
      //         url: "/manyunya2025",
      //       },
      //     ],
      //   },
    ],
  },
  {
    id: 4,
    title: "Блог",
    url: "/blog",
  },
  {
    id: 5,
    title: "Відгуки",
    url: "/feedback",
  },
  {
    id: 6,
    title: "Про мене",
    url: "/about",
  },
  //   {
  //     id: 6,
  //     title: "Shorts",
  //     url: "/shorts",
  //     roles: ["admin", "moderator"], // ❗️ admin і moderator
  //   },
]
export const menuAdmin = [
  {
    id: 1,
    title: "Адміністрування",
    roles: ["admin"], // ❗️ Доступ тільки для admin
    // skipRoleCheckIfNoUser: true, // 👈 Якщо користувача ще нема (нема БД)
    submenu: [
      {
        id: 1,
        title: "Панель адміністратора",
        roles: ["admin"], // ❗️ Доступ тільки для admin
        // skipRoleCheckIfNoUser: true, // 👈 Якщо користувача ще нема (нема БД)
        submenu: [
          {
            id: 1,
            title: "Панель адміністратора",
            url: "/admin_panel",
          },
          {
            id: 2,
            title: "Створення таблиць БД",
            url: "/admin",
          },
        ],
      },
      {
        id: 2,
        title: "Довідники",
        submenu: [
          {
            id: 1,
            title: "Користувачі",
            roles: ["admin", "moderator"], // ❗️ admin і moderator
            url: "/users",
          },
          {
            id: 3,
            title: "Відтворення слів(тест)",
            url: "/words_player",
          },
        ],
      },
      {
        id: 3,
        title: "n8n",
        submenu: [
          {
            id: 1,
            title: "YouTube",
            submenu: [
              {
                id: 1,
                title: "Умови використання",
                url: "/n8n/youtube/terms",
              },
              {
                id: 3,
                title: "Політика конфіденційності",
                url: "/n8n/youtube/privacy",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 2,
    title: "Завантаження",
    roles: ["admin", "moderator", "user"], // ❗️ admin і moderator
    submenu: [
      {
        id: 1,
        title: "Завантажити застосунок RWords",
        url: "/download",
      },
    ],
  },
]
