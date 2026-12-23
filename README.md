# PyStep: толық нұсқаулық

Бумада фронтенд те, бэкенд те бар. `supabase/schema.sql` бэкенд коды, ол Supabase-те жұмыс істейді. Қалғаны сайт.

## 0. Керек бағдарламалар
1. code.visualstudio.com → VS Code орнатыңыз.
2. git-scm.com → Git орнатыңыз (барлық терезеде Next). Сосын VS Code-ты қайта ашыңыз.
3. github.com, supabase.com, vercel.com сайттарында аккаунт ашыңыз.

## 1. Жобаны ашу
1. ZIP-ті оң жақ түймемен басып → Extract All.
2. VS Code → File → Open Folder → `index.html` тікелей ішінде тұрған `PyStep` бумасын таңдаңыз.
3. Trust сұраса, Yes.

## 2. Supabase (бэкенд)
1. supabase.com → New project → атауы `pystep`, құпиясөзді сақтаңыз, аймақ: Frankfurt → Create. 1–2 минут күтіңіз.
2. VS Code-та `supabase/schema.sql` ашыңыз → Ctrl+A → Ctrl+C.
3. Supabase → SQL Editor → New query → Ctrl+V → Run. "Success" шығуы керек. Бір-ақ рет іске қосыңыз.
4. Table Editor ашып, `profiles`, `events`, `answer_keys` кестелері барын тексеріңіз.
5. Authentication → Sign In / Providers → Email → **Confirm email** өшіріңіз → Save.
6. Жоғарыдағы Connect түймесінен Project URL, ал Project Settings → API Keys бетінен **publishable** кілтін көшіріңіз.
7. VS Code-та `config.js` ашып, екі мәнді тырнақшаның ішіне қойыңыз → Ctrl+S.

**secret / service_role кілтін ешқашан қоймаңыз.**

## 3. Компьютерде тексеру
1. VS Code сол жағындағы Extensions → `Live Server` (Ritwick Dey) → Install.
2. `index.html` → оң жақ түйме → Open with Live Server. Браузерде сайт ашылады.
3. «Кіру» → аты, email, құпиясөз (кемінде 8 таңба) → «Тіркелу».
4. Бір сабақ өтіп, 10 секунд күтіңіз. Supabase → Table Editor → `events` кестесінде жол пайда болуы керек.

## 4. GitHub-қа салу
1. Алғаш рет болса: VS Code → Terminal → New Terminal, екі команданы өз дерегіңізбен бөлек-бөлек жазып, Enter басыңыз:

       git config --global user.name "Атыңыз"
       git config --global user.email "сіздің@email.com"

2. Сол жақтағы Source Control (тармақ белгісі) → **Publish to GitHub**.
3. GitHub-қа кіруге рұқсат сұраса, Allow → браузерде растаңыз.
4. `Publish to GitHub public repository` таңдаңыз, барлық файл белгіленген күйі OK.
5. Тексеру: github.com-дағы `PyStep` репозиторийінде `index.html` негізгі бетте тұр.

## 5. Интернетке шығару (Vercel)
1. vercel.com → Continue with GitHub.
2. Add New → Project → `PyStep` → Import. Тізімде болмаса, GitHub рұқсаттарын реттеу сілтемесін басып, репозиторийді қосыңыз.
3. Framework Preset: **Other** → Deploy. Басқа ештеңе өзгертпеңіз, Environment Variables керек емес.
4. 1 минуттан кейін `....vercel.app` сілтемесі шығады.
5. Тексеру: сілтемені телефоннан ашып, сол email-мен кіріңіз. XP мен сабақ көрінуі керек.

## 6. Кейін өзгеріс енгізу
Файлды өзгертіп, Ctrl+S → Source Control → хабарлама жазыңыз (мысалы, `түзету`) → Commit → Sync Changes. Vercel сайтты өзі жаңартады.

## Қате шықса
- **«Кіру» түймесі жоқ:** `config.js` мәндері қойылмаған немесе сақталмаған.
- **Invalid API key:** publishable кілтін толық көшіріңіз.
- **Email not confirmed:** 2.5-қадамды орындаңыз, Authentication → Users ішінен ескі пайдаланушыны өшіріп, қайта тіркеліңіз.
- **Publish to GitHub түймесі жоқ:** Git орнатылғанын тексеріп, VS Code-ты қайта ашыңыз.
- **Сайт 1 аптадан кейін кірмей қалды:** Supabase Dashboard → Restore.

## Шектеулер
Жауаптар сайт кодында ашық, ал жоба мен «қатені тап» нәтижесін сервер тексермейді. Құпиясөзді қалпына келтіру әзірге жоқ.
