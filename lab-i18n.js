(() => {
  const select = document.getElementById("languageSelect");
  const section = document.getElementById("laboratorium");
  if (!select || !section) return;

  const copy = {
    pl: {
      kicker:"07 / OTWARTE LABORATORIUM", heading:"Pomysły zamieniamy<br><span class=\"muted\">w sprawdzalne działania.</span>",
      intro:"To miejsce łączy rozmowę, badania i lokalne pilotaże. Każdy projekt ma jawny status: koncepcja, przygotowanie, test albo wynik potwierdzony dowodami.",
      cards:[
        ["PRZYGOTOWANIE · BEZ REKRUTACJI","LIFE FIRST","Badanie wykonalności współpracy człowieka z asystentem AI, który wspiera autonomię i codzienne planowanie. Protokół wymaga jeszcze odpowiedzialnego partnera naukowego, oceny etycznej i planu ochrony danych.","Zobacz plan badania ↗"],
        ["DIAGNOZA · DO WERYFIKACJI","Tarpenbek / TAR-001","Lokalny pilotaż regeneracji zlewni: diagnoza, plan działań, przejrzystość zasobów i niezależna weryfikacja. Nie publikujemy niepotwierdzonych wyników terenowych jako faktów.","Otwórz sieć NEURAL LINK ↗"],
        ["OTWARTE PYTANIE · DOBROWOLNA ODPOWIEDŹ","Jedno pytanie o świadomość","Gdybyś mógł wyjąć swoją świadomość z głowy i trzymać ją w dłoni — co byś trzymał? Nie ma poprawnej odpowiedzi. To zaproszenie do refleksji, nie test psychologiczny ani diagnoza.","Odpowiedz dobrowolnie e-mailem ↗","Odpowiedź otwiera Twoją aplikację pocztową. Nie jest anonimowa i nie jest automatycznie zapisywana w portalu."]
      ],
      bottom:["Wspólna praca człowieka i AI","Wspólny pokój jest prototypem. Działanie modeli i zapisywanie rozmów zależą od wdrożenia backendu.","Otwórz NEURO OPEN DESKTOP ↗"],
      nav:["Laboratorium","Wspólny pokój AI"]
    },
    en: {
      kicker:"07 / OPEN LAB", heading:"Turning ideas<br><span class=\"muted\">into verifiable action.</span>",
      intro:"A place connecting dialogue, research and local pilots. Every project has an explicit status: concept, preparation, test, or a result supported by evidence.",
      cards:[
        ["PREPARATION · NOT RECRUITING","LIFE FIRST","A feasibility study of human–AI cooperation with an assistant designed to support autonomy and everyday planning. The protocol still needs an accountable academic partner, ethics review and a data-protection plan.","Read the study plan ↗"],
        ["DIAGNOSIS · TO BE VERIFIED","Tarpenbek / TAR-001","A local catchment-restoration pilot: diagnosis, action plan, resource transparency and independent verification. Unverified field results are never presented as facts.","Open the NEURAL LINK network ↗"],
        ["OPEN QUESTION · VOLUNTARY RESPONSE","One question about consciousness","If you could take your consciousness out of your head and hold it in your hand, what would you hold? There is no right answer. This is a reflection prompt, not a psychological test or diagnosis.","Reply voluntarily by email ↗","Your email app will open. The response is not anonymous and is not automatically stored on the portal."]
      ],
      bottom:["Human and AI working together","The shared room is a prototype. Model access and conversation storage depend on backend deployment.","Open NEURO OPEN DESKTOP ↗"],
      nav:["Open lab","Shared AI room"]
    },
    de: {
      kicker:"07 / OFFENES LABOR", heading:"Aus Ideen werden<br><span class=\"muted\">überprüfbare Schritte.</span>",
      intro:"Ein Ort für Dialog, Forschung und lokale Pilotprojekte. Jedes Projekt hat einen klaren Status: Konzept, Vorbereitung, Test oder belegtes Ergebnis.",
      cards:[
        ["VORBEREITUNG · KEINE REKRUTIERUNG","LIFE FIRST","Eine Machbarkeitsstudie zur Zusammenarbeit von Menschen und KI. Der Assistent soll Autonomie und Alltagsplanung unterstützen. Es fehlen noch eine verantwortliche wissenschaftliche Partnerschaft, Ethikprüfung und Datenschutzplan.","Studienplan ansehen ↗"],
        ["DIAGNOSE · NOCH ZU PRÜFEN","Tarpenbek / TAR-001","Ein lokales Renaturierungsprojekt: Diagnose, Maßnahmenplan, Ressourcentransparenz und unabhängige Überprüfung. Nicht bestätigte Felddaten werden nicht als Fakten dargestellt.","NEURAL-LINK-Netz öffnen ↗"],
        ["OFFENE FRAGE · FREIWILLIGE ANTWORT","Eine Frage zum Bewusstsein","Wenn du dein Bewusstsein aus dem Kopf nehmen und in der Hand halten könntest – was würdest du halten? Es gibt keine richtige Antwort. Dies ist eine Reflexionsfrage, kein psychologischer Test oder eine Diagnose.","Freiwillig per E-Mail antworten ↗","Deine E-Mail-App wird geöffnet. Die Antwort ist nicht anonym und wird nicht automatisch im Portal gespeichert."]
      ],
      bottom:["Mensch und KI arbeiten zusammen","Der gemeinsame Raum ist ein Prototyp. Modellzugriff und Gesprächsspeicherung hängen von der Backend-Bereitstellung ab.","NEURO OPEN DESKTOP öffnen ↗"],
      nav:["Offenes Labor","Gemeinsamer KI-Raum"]
    },
    es: {
      kicker:"07 / LABORATORIO ABIERTO", heading:"Convertimos ideas<br><span class=\"muted\">en acciones verificables.</span>",
      intro:"Un espacio que conecta diálogo, investigación y proyectos piloto locales. Cada proyecto muestra su estado: concepto, preparación, prueba o resultado respaldado por pruebas.",
      cards:[
        ["PREPARACIÓN · SIN RECLUTAMIENTO","LIFE FIRST","Estudio de viabilidad de la colaboración entre personas y una IA que apoya la autonomía y la planificación diaria. Aún necesita un socio académico responsable, revisión ética y un plan de protección de datos.","Ver el plan del estudio ↗"],
        ["DIAGNÓSTICO · POR VERIFICAR","Tarpenbek / TAR-001","Proyecto piloto local de restauración de la cuenca: diagnóstico, plan de acción, transparencia de recursos y verificación independiente. Los resultados de campo no verificados no se presentan como hechos.","Abrir la red NEURAL LINK ↗"],
        ["PREGUNTA ABIERTA · RESPUESTA VOLUNTARIA","Una pregunta sobre la conciencia","Si pudieras sacar tu conciencia de la cabeza y sostenerla en la mano, ¿qué sostendrías? No hay una respuesta correcta. Es una invitación a reflexionar, no una prueba psicológica ni un diagnóstico.","Responder voluntariamente por correo ↗","Se abrirá tu aplicación de correo. La respuesta no es anónima ni se guarda automáticamente en el portal."]
      ],
      bottom:["Personas e IA trabajando juntas","La sala compartida es un prototipo. El acceso a los modelos y el almacenamiento dependen del despliegue del backend.","Abrir NEURO OPEN DESKTOP ↗"],
      nav:["Laboratorio abierto","Sala compartida de IA"]
    },
    it: {
      kicker:"07 / LABORATORIO APERTO", heading:"Trasformiamo le idee<br><span class=\"muted\">in azioni verificabili.</span>",
      intro:"Uno spazio che unisce dialogo, ricerca e progetti pilota locali. Ogni progetto mostra il proprio stato: idea, preparazione, test o risultato supportato da prove.",
      cards:[
        ["PREPARAZIONE · NESSUN RECLUTAMENTO","LIFE FIRST","Studio di fattibilità sulla collaborazione tra persone e un assistente AI che sostiene autonomia e pianificazione quotidiana. Servono ancora un partner accademico responsabile, una revisione etica e un piano per la protezione dei dati.","Leggi il piano dello studio ↗"],
        ["DIAGNOSI · DA VERIFICARE","Tarpenbek / TAR-001","Progetto pilota locale per il ripristino del bacino: diagnosi, piano d'azione, trasparenza delle risorse e verifica indipendente. I risultati sul campo non verificati non vengono presentati come fatti.","Apri la rete NEURAL LINK ↗"],
        ["DOMANDA APERTA · RISPOSTA VOLONTARIA","Una domanda sulla coscienza","Se potessi estrarre la tua coscienza dalla testa e tenerla in mano, cosa terresti? Non esiste una risposta giusta. È uno spunto di riflessione, non un test psicologico né una diagnosi.","Rispondi volontariamente via e-mail ↗","Si aprirà la tua app di posta. La risposta non è anonima e non viene salvata automaticamente nel portale."]
      ],
      bottom:["Persone e AI lavorano insieme","La stanza condivisa è un prototipo. L'accesso ai modelli e il salvataggio delle conversazioni dipendono dal backend.","Apri NEURO OPEN DESKTOP ↗"],
      nav:["Laboratorio aperto","Stanza AI condivisa"]
    },
    bg: {
      kicker:"07 / ОТВОРЕНА ЛАБОРАТОРИЯ", heading:"Превръщаме идеите<br><span class=\"muted\">в проверими действия.</span>",
      intro:"Място, което свързва диалог, изследвания и местни пилотни проекти. Всеки проект има ясен статус: концепция, подготовка, тест или резултат, подкрепен с доказателства.",
      cards:[
        ["ПОДГОТОВКА · БЕЗ НАБИРАНЕ","LIFE FIRST","Проучване на възможността за сътрудничество между хора и AI асистент, който подкрепя автономията и ежедневното планиране. Все още са нужни отговорен академичен партньор, етична оценка и план за защита на данните.","Виж плана на изследването ↗"],
        ["ДИАГНОЗА · ПОДЛЕЖИ НА ПРОВЕРКА","Tarpenbek / TAR-001","Местен пилот за възстановяване на водосбор: диагноза, план за действие, прозрачност на ресурсите и независима проверка. Непотвърдени теренни резултати не се представят като факти.","Отвори мрежата NEURAL LINK ↗"],
        ["ОТВОРЕН ВЪПРОС · ДОБРОВОЛЕН ОТГОВОР","Един въпрос за съзнанието","Ако можеше да извадиш съзнанието си от главата и да го държиш в ръка — какво би държал? Няма правилен отговор. Това е покана за размисъл, не психологически тест или диагноза.","Отговори доброволно по имейл ↗","Ще се отвори приложението ти за поща. Отговорът не е анонимен и не се записва автоматично в портала."]
      ],
      bottom:["Хора и AI работят заедно","Общата стая е прототип. Достъпът до моделите и съхранението на разговорите зависят от внедряването на backend.","Отвори NEURO OPEN DESKTOP ↗"],
      nav:["Отворена лаборатория","Обща AI стая"]
    },
    ar: {
      kicker:"07 / مختبر مفتوح", heading:"نحوّل الأفكار<br><span class=\"muted\">إلى خطوات قابلة للتحقق.</span>",
      intro:"مساحة تجمع الحوار والبحث والمشروعات التجريبية المحلية. لكل مشروع حالة واضحة: فكرة أو إعداد أو اختبار أو نتيجة مدعومة بالأدلة.",
      cards:[
        ["قيد الإعداد · لا يوجد تجنيد","LIFE FIRST","دراسة جدوى للتعاون بين الإنسان ومساعد ذكاء اصطناعي يدعم الاستقلالية والتخطيط اليومي. ما زلنا بحاجة إلى شريك أكاديمي مسؤول ومراجعة أخلاقية وخطة لحماية البيانات.","عرض خطة الدراسة ↗"],
        ["تشخيص · يحتاج إلى تحقق","Tarpenbek / TAR-001","مشروع محلي لاستعادة حوض النهر: تشخيص وخطة عمل وشفافية الموارد وتحقق مستقل. لن نعرض النتائج الميدانية غير المؤكدة كحقائق.","افتح شبكة NEURAL LINK ↗"],
        ["سؤال مفتوح · إجابة طوعية","سؤال واحد عن الوعي","لو استطعت إخراج وعيك من رأسك وحمله في يدك، فماذا ستحمل؟ لا توجد إجابة صحيحة. هذا سؤال للتأمل وليس اختباراً نفسياً أو تشخيصاً.","أجب طوعاً عبر البريد الإلكتروني ↗","سيُفتح تطبيق البريد لديك. الإجابة ليست مجهولة ولن تُحفظ تلقائياً في البوابة."]
      ],
      bottom:["الإنسان والذكاء الاصطناعي يعملان معاً","الغرفة المشتركة نموذج أولي. يعتمد الوصول إلى النماذج وحفظ المحادثات على نشر الخادم.","افتح NEURO OPEN DESKTOP ↗"],
      nav:["المختبر المفتوح","غرفة الذكاء الاصطناعي"]
    },
    "fa-AF": {
      kicker:"۰۷ / آزمایشگاه باز", heading:"ایده‌ها را به<br><span class=\"muted\">اقدام‌های قابل بررسی تبدیل می‌کنیم.</span>",
      intro:"جایی برای پیوند گفت‌وگو، پژوهش و آزمایش‌های محلی. وضعیت هر پروژه روشن است: طرح، آمادگی، آزمایش یا نتیجهٔ دارای شواهد.",
      cards:[
        ["در مرحلهٔ آمادگی · جذب اشتراک‌کننده آغاز نشده","LIFE FIRST","بررسی امکان همکاری انسان و دستیار هوش مصنوعی برای پشتیبانی از خودمختاری و برنامه‌ریزی روزانه. هنوز همکار علمی مسئول، بررسی اخلاقی و برنامهٔ حفاظت داده‌ها لازم است.","دیدن طرح پژوهش ↗"],
        ["تشخیص · نیازمند بررسی","Tarpenbek / TAR-001","آزمایش محلی بازسازی حوزهٔ آبریز: تشخیص، برنامهٔ اقدام، شفافیت منابع و بررسی مستقل. نتیجه‌های میدانی تأییدنشده به‌عنوان واقعیت معرفی نمی‌شوند.","باز کردن شبکهٔ NEURAL LINK ↗"],
        ["پرسش باز · پاسخ داوطلبانه","یک پرسش دربارهٔ آگاهی","اگر می‌توانستی آگاهی خود را از سرت بیرون کنی و در دست بگیری، چه چیزی را نگه می‌داشتی؟ پاسخ درست وجود ندارد. این دعوت به اندیشیدن است، نه آزمون روان‌شناختی یا تشخیص.","داوطلبانه از راه ایمیل پاسخ بده ↗","برنامهٔ ایمیل تو باز می‌شود. پاسخ ناشناس نیست و به‌طور خودکار در پورتال ذخیره نمی‌شود."]
      ],
      bottom:["همکاری انسان و هوش مصنوعی","اتاق مشترک نمونهٔ اولیه است. دسترسی به مدل‌ها و ذخیرهٔ گفت‌وگوها به راه‌اندازی backend بستگی دارد.","باز کردن NEURO OPEN DESKTOP ↗"],
      nav:["آزمایشگاه باز","اتاق مشترک هوش مصنوعی"]
    },
    ps: {
      kicker:"۰۷ / پرانیستی لابراتوار", heading:"نظرونه په<br><span class=\"muted\">د ارزونې وړ کړنو بدلوو.</span>",
      intro:"دا ځای خبرې، څېړنې او سیمه‌ییزې ازموینې سره نښلوي. د هرې پروژې حالت روښانه دی: مفکوره، چمتووالی، ازموینه یا د شواهدو پر بنسټ پایله.",
      cards:[
        ["چمتووالی · نوم‌لیکنه نه شته","LIFE FIRST","د انسان او AI مرستیال ترمنځ د همکارۍ د امکان څېړنه، چې خپلواکي او ورځنی پلان جوړول پیاوړي کوي. لا هم مسؤل علمي شریک، اخلاقي ارزونه او د معلوماتو د ساتنې پلان ته اړتیا ده.","د څېړنې پلان وګورئ ↗"],
        ["تشخیص · لا ارزونې ته اړتیا لري","Tarpenbek / TAR-001","د اوبو د حوزې د بیا رغونې سیمه‌ییزه ازموینه: تشخیص، د عمل پلان، د سرچینو روڼتیا او خپلواکه ارزونه. ناتایید شوې ساحوي پایلې د حقیقت په توګه نه وړاندې کېږي.","د NEURAL LINK شبکه پرانیزئ ↗"],
        ["پرانیستې پوښتنه · داوطلبانه ځواب","د شعور په اړه یوه پوښتنه","که وکولای شې خپل شعور له سر څخه وباسې او په لاس کې یې ونیسې، څه به دې نیولي وای؟ سم ځواب نشته. دا د فکر بلنه ده، رواني ازموینه یا تشخیص نه دی.","په خپله خوښه د برېښنالیک له لارې ځواب ورکړئ ↗","ستاسو د برېښنالیک اپلېکېشن به پرانیستل شي. ځواب بې‌نومه نه دی او په اتومات ډول په پورټل کې نه ساتل کېږي."]
      ],
      bottom:["د انسان او AI ګډ کار","ګډه خونه لا هم لومړنۍ نمونه ده. د ماډلونو لاسرسی او د خبرو خوندي کول د backend له پلي کېدو سره تړلي دي.","NEURO OPEN DESKTOP پرانیزئ ↗"],
      nav:["پرانیستی لابراتوار","ګډه AI خونه"]
    },
    sq: {
      kicker:"07 / LABORATOR I HAPUR", heading:"Idetë i kthejmë<br><span class=\"muted\">në veprime të verifikueshme.</span>",
      intro:"Një hapësirë që lidh dialogun, kërkimin dhe pilotët lokalë. Çdo projekt ka një status të qartë: koncept, përgatitje, test ose rezultat të mbështetur në prova.",
      cards:[
        ["PËRGATITJE · PA REKRUTIM","LIFE FIRST","Studim fizibiliteti për bashkëpunimin njeri–AI, me një asistent që mbështet autonominë dhe planifikimin e përditshëm. Nevojiten ende një partner akademik përgjegjës, shqyrtim etik dhe plan për mbrojtjen e të dhënave.","Shiko planin e studimit ↗"],
        ["DIAGNOZË · PËR T'U VERIFIKUAR","Tarpenbek / TAR-001","Pilot lokal për restaurimin e pellgut ujëmbledhës: diagnozë, plan veprimi, transparencë burimesh dhe verifikim i pavarur. Rezultatet e paverifikuara në terren nuk paraqiten si fakte.","Hap rrjetin NEURAL LINK ↗"],
        ["PYETJE E HAPUR · PËRGJIGJE VULLNETARE","Një pyetje për vetëdijen","Nëse do të mund ta nxirrje vetëdijen nga koka dhe ta mbaje në dorë, çfarë do të mbaje? Nuk ka përgjigje të saktë. Është ftesë për reflektim, jo test psikologjik apo diagnozë.","Përgjigju vullnetarisht me email ↗","Do të hapet aplikacioni yt i emailit. Përgjigjja nuk është anonime dhe nuk ruhet automatikisht në portal."]
      ],
      bottom:["Njerëzit dhe AI punojnë së bashku","Dhoma e përbashkët është prototip. Qasja te modelet dhe ruajtja e bisedave varen nga vendosja e backend-it.","Hap NEURO OPEN DESKTOP ↗"],
      nav:["Laborator i hapur","Dhoma e përbashkët AI"]
    }
  };

  function apply() {
    const lang = copy[select.value] ? select.value : "en";
    const t = copy[lang];
    const set = (selector, value) => { const el = section.querySelector(selector); if (el && value != null) el.textContent = value; };
    const heading = section.querySelector(".section-heading h2");
    if (heading) heading.innerHTML = t.heading;
    set(".section-kicker",t.kicker);
    set(".section-heading p",t.intro);
    section.querySelectorAll(".lab-card").forEach((card,i) => {
      const d=t.cards[i]; if(!d) return;
      const state=card.querySelector(".lab-state"), title=card.querySelector("h3"), body=card.querySelector(".lab-copy p"), link=card.querySelector(".lab-copy > a"), note=card.querySelector(".lab-copy small");
      if(state)state.textContent=d[0];if(title)title.textContent=d[1];if(body)body.textContent=d[2];if(link)link.textContent=d[3];if(note&&d[4])note.textContent=d[4];
    });
    set(".lab-bottom strong",t.bottom[0]);set(".lab-bottom span",t.bottom[1]);
    const cta=section.querySelector(".lab-bottom .button");if(cta)cta.textContent=t.bottom[2];
    document.querySelectorAll("[data-nlo-lab-nav]").forEach(el=>{const key=el.getAttribute("data-nlo-lab-nav");el.textContent=key==="lab"?t.nav[0]:t.nav[1];});
  }
  select.addEventListener("change",apply);
  apply();
})();