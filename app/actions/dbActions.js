// app/actions/dbActions.js
"use server"

import { sql } from "@/lib/dbConfig"
import { requireAdmin, requireAdminOrBootstrap } from "@/lib/requireAdmin"

export async function initTables() {
  await requireAdminOrBootstrap()
  return await initTablesInternal()
}

async function initTablesInternal() {
  // --- НОВА таблиця статистики ---
  await sql`
      CREATE TABLE IF NOT EXISTS site_stats (
        id SERIAL PRIMARY KEY,
        visits INTEGER DEFAULT 0,
        app_downloads INTEGER DEFAULT 0,
        word_downloads INTEGER DEFAULT 0,
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `
  // Якщо треба, можна вставити початковий рядок із нулями
  await sql`
      INSERT INTO site_stats (id, visits, app_downloads, word_downloads)
      VALUES (1, 0, 0, 0)
      ON CONFLICT (id) DO NOTHING;
    `

  // users
  await sql`
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    name TEXT,
    role TEXT NOT NULL DEFAULT 'user',
    avatar TEXT DEFAULT '',
    provider TEXT DEFAULT 'credentials', -- 👈 ДОДАНО provider
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  );`

  // user_stats
  await sql`
  CREATE TABLE IF NOT EXISTS user_stats (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  visits INTEGER DEFAULT 0,
  app_downloads INTEGER DEFAULT 0,
  word_downloads INTEGER DEFAULT 0,
  updated_at TIMESTAMP DEFAULT NOW()
);`
  // =====================================================
  // sections
  await sql`
    CREATE TABLE IF NOT EXISTS sections (
      id SERIAL PRIMARY KEY,
      pn INTEGER DEFAULT 0,
      link TEXT DEFAULT '',
      name TEXT NOT NULL,
      user_id INTEGER NOT NULL,
      CONSTRAINT fk_user_section FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );`

  // додати запис "інше" у sections
  const userId = 1 // для демо, бо ще нема авторизації
  const userExists = (await sql`SELECT 1 FROM users WHERE id = ${userId}`).length > 0
  // Перевіряємо, чи є хоча б один рядок у sections
  const sectionsExist = await sql`SELECT 1 FROM sections LIMIT 1;`

  if (userExists && sectionsExist.length === 0) {
    // додати запис "інше" у sections
    await sql`
    INSERT INTO sections (pn, name,  user_id)
    VALUES (0, 'інше',  ${userId})`
  }

  // topics
  await sql`
    CREATE TABLE IF NOT EXISTS topics (
      id SERIAL PRIMARY KEY,
      pn INTEGER DEFAULT 0,
      name TEXT NOT NULL,
      link TEXT DEFAULT '',
      section_id INTEGER DEFAULT 1,
      user_id INTEGER NOT NULL,
      CONSTRAINT fk_section FOREIGN KEY(section_id) REFERENCES sections(id) ON DELETE CASCADE,
      CONSTRAINT fk_user_topic FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );`
  // додати запис "інше" у topics
  // Перевіряємо, чи є хоча б один рядок у topics
  const topicsExist = await sql`SELECT 1 FROM topics LIMIT 1;`

  if (userExists && topicsExist.length === 0) {
    // додати запис "інше" у topics
    await sql`
    INSERT INTO topics (pn, name, link, section_id, user_id)
    VALUES (0, 'інше', '', 1, ${userId})`
  }

  // words
  await sql`
    CREATE TABLE IF NOT EXISTS words (
      id SERIAL PRIMARY KEY,
      pn INTEGER DEFAULT 0,
      topic_id INTEGER DEFAULT 1,
      word TEXT NOT NULL,
      translation TEXT DEFAULT '',
      know BOOLEAN DEFAULT false,
      img TEXT DEFAULT '',
      group_key TEXT DEFAULT '',
      type TEXT DEFAULT '',
      user_id INTEGER NOT NULL,
      CONSTRAINT fk_topic FOREIGN KEY(topic_id) REFERENCES topics(id) ON DELETE CASCADE,
      CONSTRAINT fk_user_word FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );`
  // =====================================================
  // pictures_sections
  await sql`
    CREATE TABLE IF NOT EXISTS pictures_sections (
      id SERIAL PRIMARY KEY,
      pn INTEGER DEFAULT 0,
      name TEXT NOT NULL,
      user_id INTEGER NOT NULL,
      CONSTRAINT fk_user_section FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );`

  // додати запис "інше" у sections
  //   const userId = 1 /// для демо, бо ще нема авторизації
  // Перевіряємо, чи є хоча б один рядок у pictures_sections
  const picturesSectionsExist = await sql`SELECT 1 FROM pictures_sections LIMIT 1;`

  if (userExists && picturesSectionsExist.length === 0) {
    // додати запис "інше" у sections
    await sql`
    INSERT INTO pictures_sections (pn, name, user_id)
    VALUES (0, 'інше', ${userId})`
  }

  // pictures_topics
  await sql`
    CREATE TABLE IF NOT EXISTS pictures_topics (
      id SERIAL PRIMARY KEY,
      pn INTEGER DEFAULT 0,
      name TEXT NOT NULL,
      pictures_sections_id INTEGER DEFAULT 1,
      user_id INTEGER NOT NULL,
      CONSTRAINT fk_section FOREIGN KEY(pictures_sections_id) REFERENCES pictures_sections(id) ON DELETE CASCADE,
      CONSTRAINT fk_user_topic FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );`
  // додати запис "інше" у pictures_topics
  // Перевіряємо, чи є хоча б один рядок у pictures_topics
  const picturesTopicsExist = await sql`SELECT 1 FROM pictures_topics LIMIT 1;`

  if (userExists && picturesTopicsExist.length === 0) {
    // додати запис "інше" у pictures_topics
    await sql`
    INSERT INTO pictures_topics (pn, name, pictures_sections_id, user_id)
    VALUES (0, 'інше', 1, ${userId})`
  }

  // pictures (stores image metadata, linked to pictures_topics and users)
  await sql`
    CREATE TABLE IF NOT EXISTS pictures (
      id SERIAL PRIMARY KEY,
      pn INTEGER DEFAULT 0,
      topic_id INTEGER DEFAULT 1,
      pictures_name TEXT DEFAULT '',
      title TEXT NOT NULL,
      file_name TEXT,
      url TEXT NOT NULL,
      public_id  TEXT NOT NULL,
      format TEXT,
      width INTEGER,
      height INTEGER,
      bytes INTEGER,
      original_bytes INTEGER,
      created_at TIMESTAMP DEFAULT NOW(),
      user_id INTEGER NOT NULL,
      file_type TEXT,
      media_type TEXT DEFAULT 'image',
      CONSTRAINT fk_topic FOREIGN KEY(topic_id) REFERENCES pictures_topics(id) ON DELETE CASCADE,
      CONSTRAINT fk_user_word FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );`
  // =====================================================

  // posts (блог)
  await sql`
    CREATE TABLE IF NOT EXISTS posts (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW(),
      CONSTRAINT fk_user_post FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );`

  // comments (блог)
  await sql`
    CREATE TABLE IF NOT EXISTS comments (
      id SERIAL PRIMARY KEY,
      post_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW(),
      CONSTRAINT fk_post_comment FOREIGN KEY(post_id) REFERENCES posts(id) ON DELETE CASCADE,
      CONSTRAINT fk_user_comment FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );`
  // feedback
  await sql`
    CREATE TABLE IF NOT EXISTS feedback (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE SET NULL,
        type VARCHAR(50) NOT NULL,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);`
  console.log("✅ dbActions: Всі таблиці ініціалізовані.")
  //   -----------
  // Користувацькі налаштування
  await sql`
    CREATE TABLE IF NOT EXISTS users_settings (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    from_lang TEXT NOT NULL DEFAULT 'EN',
    to_lang TEXT NOT NULL DEFAULT 'UK',
    updated_at TIMESTAMP DEFAULT NOW()
    );
    `
  // Для розширення до Chrom яке дозволить читання з сайтів у Chrom з занесенням невідомих слів у БД (логін + видача токена, перевірка токена, додавання слова).
  await sql`
    CREATE TABLE IF NOT EXISTS api_tokens (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash TEXT NOT NULL UNIQUE,
        name TEXT DEFAULT 'Browser Extension',
        created_at TIMESTAMP DEFAULT NOW(),
        last_used_at TIMESTAMP
    );
    `
  await sql`
    CREATE INDEX IF NOT EXISTS idx_api_tokens_hash ON api_tokens(token_hash);
    `

  // --- Нотатки (особисті). origin: 'app' | 'site'. Час у мілісекундах (BIGINT) ---
  await sql`
    CREATE TABLE IF NOT EXISTS note_section (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      pn INTEGER DEFAULT 0,
      name TEXT NOT NULL,
      UNIQUE (user_id, name)
    );`
  await sql`
    CREATE TABLE IF NOT EXISTS note_themes (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      section_id INTEGER NOT NULL REFERENCES note_section(id) ON DELETE CASCADE,
      pn INTEGER DEFAULT 0,
      name TEXT DEFAULT '',
      uuid TEXT NOT NULL UNIQUE,
      origin TEXT NOT NULL DEFAULT 'site',
      updated_at BIGINT,
      deleted_at BIGINT
    );`
  await sql`
    CREATE TABLE IF NOT EXISTS notes (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      theme_id INTEGER NOT NULL REFERENCES note_themes(id) ON DELETE CASCADE,
      pn INTEGER DEFAULT 0,
      text TEXT DEFAULT '',
      uuid TEXT NOT NULL UNIQUE,
      origin TEXT NOT NULL DEFAULT 'site',
      updated_at BIGINT,
      deleted_at BIGINT
    );`
  await sql`CREATE INDEX IF NOT EXISTS idx_notes_theme_id ON notes(theme_id)`
  await sql`CREATE INDEX IF NOT EXISTS idx_note_themes_section_id ON note_themes(section_id)`

  // ── Нові колонки в уже існуючих таблицях (дописуй сюди по рядку, коли міняєш схему) ──
  await sql`ALTER TABLE sections ADD COLUMN IF NOT EXISTS link TEXT DEFAULT ''`
  await sql`ALTER TABLE topics ADD COLUMN IF NOT EXISTS link TEXT DEFAULT ''`
  await sql`ALTER TABLE sections ADD COLUMN IF NOT EXISTS is_private BOOLEAN DEFAULT false`
  await sql`ALTER TABLE note_themes ADD COLUMN IF NOT EXISTS flag BOOLEAN DEFAULT false`
  await sql`ALTER TABLE note_themes ADD COLUMN IF NOT EXISTS comment TEXT DEFAULT ''`
  await sql`ALTER TABLE notes ADD COLUMN IF NOT EXISTS done BOOLEAN DEFAULT false`

  if (!userExists) {
    return {
      message:
        "⚠️ Таблиці створено, але користувача з id = 1 немає, тому записи «інше» не додано. Що зробити:\n" +
        "1. У папці сайту: $env:P='НОВИЙ_ПАРОЛЬ'  і далі  node -e \"require('bcrypt').hash(process.env.P,10).then(console.log)\"\n" +
        "2. У консолі бази: INSERT INTO users (id, email, password_hash, name, role, provider, is_active, email_verified) VALUES (1, 'EMAIL', 'ХЕШ', 'Admin', 'admin', 'credentials', true, true);\n" +
        "3. Там само: SELECT setval(pg_get_serial_sequence('users','id'), 1);\n" +
        "4. Натисни «Створити таблиці» ще раз.",
    }
  }
  return { message: "✅ Таблиці створено успішно!" }
}
// ============================================================================
export async function resetTables() {
  await requireAdmin()
  await sql`DROP TABLE IF EXISTS site_stats;`
  await sql`DROP TABLE IF EXISTS user_stats;`
  await sql`DROP TABLE IF EXISTS pictures;`
  await sql`DROP TABLE IF EXISTS pictures_topics;`
  await sql`DROP TABLE IF EXISTS pictures_sections;`
  await sql`DROP TABLE IF EXISTS comments;`
  await sql`DROP TABLE IF EXISTS posts;`
  await sql`DROP TABLE IF EXISTS words;`
  await sql`DROP TABLE IF EXISTS topics;`
  await sql`DROP TABLE IF EXISTS sections;`

  return await initTablesInternal()
}

// повне скидання разом із користувачами
export async function resetAllTables() {
  await requireAdmin()
  await sql`DROP TABLE IF EXISTS site_stats;`
  await sql`DROP TABLE IF EXISTS api_tokens;`
  await sql`DROP TABLE IF EXISTS users_settings;`
  await sql`DROP TABLE IF EXISTS feedback;`
  await sql`DROP TABLE IF EXISTS user_stats;`
  await sql`DROP TABLE IF EXISTS pictures;`
  await sql`DROP TABLE IF EXISTS pictures_topics;`
  await sql`DROP TABLE IF EXISTS pictures_sections;`
  await sql`DROP TABLE IF EXISTS comments;`
  await sql`DROP TABLE IF EXISTS posts;`
  await sql`DROP TABLE IF EXISTS words;`
  await sql`DROP TABLE IF EXISTS topics;`
  await sql`DROP TABLE IF EXISTS sections;`
  await sql`DROP TABLE IF EXISTS notes;`
  await sql`DROP TABLE IF EXISTS note_themes;`
  await sql`DROP TABLE IF EXISTS note_section;`
  await sql`DROP TABLE IF EXISTS users;`

  return await initTablesInternal()
}

// Перевірка підключення
export async function checkConnection() {
  try {
    const result = await sql`SELECT NOW()`
    return { time: result[0].now }
  } catch (err) {
    console.error("❌ DB Error:", err)
    throw new Error("Database connection failed: " + err.message)
  }
}
// Створення політик доступу / Вмикає RLS для всіх таблиць;
// Створює політики для кожної операції (SELECT, INSERT, UPDATE, DELETE) відповідно до твоїх правил:
// Для users — доступ лише адміну;
// Для інших таблиць:SELECT — всі;INSERT — тільки зареєстровані (перевірка auth.uid() IS NOT NULL);
// UPDATE, DELETE — тільки власник (user_id = auth.uid()).
export async function createRLSPolicies() {
  // Увімкнути RLS на таблицях
  await requireAdmin()
  await sql`ALTER TABLE users ENABLE ROW LEVEL SECURITY;`
  await sql`ALTER TABLE sections ENABLE ROW LEVEL SECURITY;`
  await sql`ALTER TABLE topics ENABLE ROW LEVEL SECURITY;`
  await sql`ALTER TABLE words ENABLE ROW LEVEL SECURITY;`
  await sql`ALTER TABLE posts ENABLE ROW LEVEL SECURITY;`
  await sql`ALTER TABLE comments ENABLE ROW LEVEL SECURITY;`

  // Enable RLS for pictures-related tables
  await sql`ALTER TABLE pictures_sections ENABLE ROW LEVEL SECURITY;`
  await sql`ALTER TABLE pictures_topics ENABLE ROW LEVEL SECURITY;`
  await sql`ALTER TABLE pictures ENABLE ROW LEVEL SECURITY;`

  // --- USERS ---
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Admins can select users'
        ) THEN
          CREATE POLICY "Admins can select users"
          ON users FOR SELECT
          USING (role = 'admin');
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Admins can update users'
        ) THEN
          CREATE POLICY "Admins can update users"
          ON users FOR UPDATE
          USING (role = 'admin');
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Admins only delete users'
        ) THEN
          CREATE POLICY "Admins only delete users"
          ON users FOR DELETE
          USING (role = 'admin');
        END IF;
      END $$;
    `

  // --- SECTIONS ---
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'All can select sections'
        ) THEN
          CREATE POLICY "All can select sections"
          ON sections FOR SELECT
          USING (true);
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only authenticated can insert sections'
        ) THEN
          CREATE POLICY "Only authenticated can insert sections"
          ON sections FOR INSERT
          WITH CHECK (auth.uid() IS NOT NULL);
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only owner can update sections'
        ) THEN
          CREATE POLICY "Only owner can update sections"
          ON sections FOR UPDATE
          USING (user_id = auth.uid());
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only owner can delete sections'
        ) THEN
          CREATE POLICY "Only owner can delete sections"
          ON sections FOR DELETE
          USING (user_id = auth.uid());
        END IF;
      END $$;
    `

  // --- TOPICS ---
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'All can select topics'
        ) THEN
          CREATE POLICY "All can select topics"
          ON topics FOR SELECT
          USING (true);
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only authenticated can insert topics'
        ) THEN
          CREATE POLICY "Only authenticated can insert topics"
          ON topics FOR INSERT
          WITH CHECK (auth.uid() IS NOT NULL);
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only owner can update topics'
        ) THEN
          CREATE POLICY "Only owner can update topics"
          ON topics FOR UPDATE
          USING (user_id = auth.uid());
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only owner can delete topics'
        ) THEN
          CREATE POLICY "Only owner can delete topics"
          ON topics FOR DELETE
          USING (user_id = auth.uid());
        END IF;
      END $$;
    `

  // --- WORDS ---
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'All can select words'
        ) THEN
          CREATE POLICY "All can select words"
          ON words FOR SELECT
          USING (true);
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only authenticated can insert words'
        ) THEN
          CREATE POLICY "Only authenticated can insert words"
          ON words FOR INSERT
          WITH CHECK (auth.uid() IS NOT NULL);
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only owner can update words'
        ) THEN
          CREATE POLICY "Only owner can update words"
          ON words FOR UPDATE
          USING (user_id = auth.uid());
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only owner can delete words'
        ) THEN
          CREATE POLICY "Only owner can delete words"
          ON words FOR DELETE
          USING (user_id = auth.uid());
        END IF;
      END $$;
    `

  // --- POSTS ---
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'All can select posts'
        ) THEN
          CREATE POLICY "All can select posts"
          ON posts FOR SELECT
          USING (true);
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only authenticated can insert posts'
        ) THEN
          CREATE POLICY "Only authenticated can insert posts"
          ON posts FOR INSERT
          WITH CHECK (auth.uid() IS NOT NULL);
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only owner can update posts'
        ) THEN
          CREATE POLICY "Only owner can update posts"
          ON posts FOR UPDATE
          USING (user_id = auth.uid());
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only owner can delete posts'
        ) THEN
          CREATE POLICY "Only owner can delete posts"
          ON posts FOR DELETE
          USING (user_id = auth.uid());
        END IF;
      END $$;
    `

  // --- COMMENTS ---
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'All can select comments'
        ) THEN
          CREATE POLICY "All can select comments"
          ON comments FOR SELECT
          USING (true);
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only authenticated can insert comments'
        ) THEN
          CREATE POLICY "Only authenticated can insert comments"
          ON comments FOR INSERT
          WITH CHECK (auth.uid() IS NOT NULL);
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only owner can update comments'
        ) THEN
          CREATE POLICY "Only owner can update comments"
          ON comments FOR UPDATE
          USING (user_id = auth.uid());
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only owner can delete comments'
        ) THEN
          CREATE POLICY "Only owner can delete comments"
          ON comments FOR DELETE
          USING (user_id = auth.uid());
        END IF;
      END $$;
    `

  // --- PICTURES_SECTIONS ---
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'All can select pictures_sections'
        ) THEN
          CREATE POLICY "All can select pictures_sections"
          ON pictures_sections FOR SELECT
          USING (true);
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only authenticated can insert pictures_sections'
        ) THEN
          CREATE POLICY "Only authenticated can insert pictures_sections"
          ON pictures_sections FOR INSERT
          WITH CHECK (auth.uid() IS NOT NULL);
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only owner can update pictures_sections'
        ) THEN
          CREATE POLICY "Only owner can update pictures_sections"
          ON pictures_sections FOR UPDATE
          USING (user_id = auth.uid());
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only owner can delete pictures_sections'
        ) THEN
          CREATE POLICY "Only owner can delete pictures_sections"
          ON pictures_sections FOR DELETE
          USING (user_id = auth.uid());
        END IF;
      END $$;
    `

  // --- PICTURES_TOPICS ---
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'All can select pictures_topics'
        ) THEN
          CREATE POLICY "All can select pictures_topics"
          ON pictures_topics FOR SELECT
          USING (true);
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only authenticated can insert pictures_topics'
        ) THEN
          CREATE POLICY "Only authenticated can insert pictures_topics"
          ON pictures_topics FOR INSERT
          WITH CHECK (auth.uid() IS NOT NULL);
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only owner can update pictures_topics'
        ) THEN
          CREATE POLICY "Only owner can update pictures_topics"
          ON pictures_topics FOR UPDATE
          USING (user_id = auth.uid());
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only owner can delete pictures_topics'
        ) THEN
          CREATE POLICY "Only owner can delete pictures_topics"
          ON pictures_topics FOR DELETE
          USING (user_id = auth.uid());
        END IF;
      END $$;
    `

  // --- PICTURES ---
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'All can select pictures'
        ) THEN
          CREATE POLICY "All can select pictures"
          ON pictures FOR SELECT
          USING (true);
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only authenticated can insert pictures'
        ) THEN
          CREATE POLICY "Only authenticated can insert pictures"
          ON pictures FOR INSERT
          WITH CHECK (auth.uid() IS NOT NULL);
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only owner can update pictures'
        ) THEN
          CREATE POLICY "Only owner can update pictures"
          ON pictures FOR UPDATE
          USING (user_id = auth.uid());
        END IF;
      END $$;
    `
  await sql`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_policies WHERE policyname = 'Only owner can delete pictures'
        ) THEN
          CREATE POLICY "Only owner can delete pictures"
          ON pictures FOR DELETE
          USING (user_id = auth.uid());
        END IF;
      END $$;
    `

  console.log("✅ Політики RLS встановлені.")
}
