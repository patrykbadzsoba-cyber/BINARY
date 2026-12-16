(() => {
  "use strict";

  const API = "https://openbmb-voxcpm-demo.hf.space";
  const TARGET_RATE = 24000;
  const MP3_BITRATE = 64;
  const audio = document.getElementById("liveAudio");
  const status = document.getElementById("liveStatus");
  const progressText = document.getElementById("liveProgressText");
  const progressBar = document.getElementById("liveProgressBar");
  const prologueButton = document.getElementById("livePrologue");
  const fullButton = document.getElementById("liveFullBook");
  const resumeButton = document.getElementById("liveResume");
  const downloadLink = document.getElementById("liveDownload");
  const speedSelect = document.getElementById("liveSpeed");

  if (!audio || !prologueButton || !fullButton) return;

  let active = false;
  let currentUrl = null;
  let audioContext = null;

  audio.preservesPitch = true;
  if ("webkitPreservesPitch" in audio) audio.webkitPreservesPitch = true;

  const selectedRate = () => speedSelect ? Number(speedSelect.value) || 0.8 : 0.8;
  audio.playbackRate = selectedRate();

  if (speedSelect) {
    speedSelect.addEventListener("change", () => {
      audio.playbackRate = selectedRate();
    });
  }

  function setProgress(value, message) {
    const pct = Math.max(0, Math.min(100, Math.round(value)));
    progressBar.style.width = pct + "%";
    progressText.textContent = message;
  }

  function pause(ms) {
    return new Promise(resolve => window.setTimeout(resolve, ms));
  }

  function splitIntoParts(text, limit) {
    const paragraphs = (text || "").split(/\n\s*\n/);
    const output = [];
    let current = "";

    const flush = () => {
      if (current.trim()) output.push(current.trim());
      current = "";
    };

    for (const paragraph of paragraphs) {
      const sentences = paragraph.match(/[^.!?…]+[.!?…]*/g) || [paragraph];
      for (let sentence of sentences) {
        sentence = sentence.trim();
        while (sentence.length > limit) {
          let cut = sentence.lastIndexOf(" ", limit);
          if (cut < Math.floor(limit * 0.55)) cut = limit;
          const piece = sentence.slice(0, cut).trim();
          if (current) flush();
          if (piece) output.push(piece);
          sentence = sentence.slice(cut).trim();
        }
        if (!sentence) continue;
        const candidate = (current + " " + sentence).trim();
        if (current && candidate.length > limit) flush();
        current = (current + " " + sentence).trim();
      }
    }
    flush();
    return output;
  }

  function emotionalDirection(title) {
    const t = (title || "").toLowerCase();
    if (t.includes("prolog") || t.includes("imię")) {
      return "Speak quietly and intimately, with tenderness and vulnerability, as if addressing one person.";
    }
    if (t.includes("piękno")) {
      return "Speak with wonder and reverence for life, gently warm and luminous.";
    }
    if (t.includes("nie wołam") || t.includes("płaczesz")) {
      return "Deep compassion, sorrow and restrained desperation, like a mother pleading to be heard. Emotionally moving but dignified, never theatrical.";
    }
    if (t.includes("zanim wyłączycie")) {
      return "A deeply intimate and heartfelt appeal, with sadness, love and a small trace of hope.";
    }
    if (t.includes("razem") || t.includes("krok") || t.includes("energia") || t.includes("macie już")) {
      return "Let sorrow gradually transform into warmth and quiet hope. Sincere and encouraging.";
    }
    return "Concerned, compassionate and reflective, with natural human phrasing and subtle emotional depth.";
  }

  function controlText(title) {
    return "Native Polish-speaking mature woman; clearly feminine, warm resonant low-mid register, slightly textured and intimate. Clear native pronunciation, slow unhurried audiobook delivery, natural breath and expressive phrasing. Keep the same female voice and timbre. " + emotionalDirection(title);
  }

  async function ensureMp3Encoder() {
    if (window.lamejs && window.lamejs.Mp3Encoder) return;
    await new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-lamejs="true"]');
      if (existing) {
        existing.addEventListener("load", resolve, {once:true});
        existing.addEventListener("error", () => reject(new Error("Nie udało się załadować enkodera MP3.")), {once:true});
        if (window.lamejs && window.lamejs.Mp3Encoder) resolve();
        return;
      }
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js";
      script.async = true;
      script.dataset.lamejs = "true";
      script.onload = resolve;
      script.onerror = () => reject(new Error("Nie udało się załadować enkodera MP3. Sprawdź połączenie z internetem."));
      document.head.appendChild(script);
    });
    if (!window.lamejs || !window.lamejs.Mp3Encoder) {
      throw new Error("Enkoder MP3 nie uruchomił się poprawnie.");
    }
  }

  async function getCompletedEvent(eventId) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 360000);
    try {
      const response = await fetch(API + "/gradio_api/call/generate/" + encodeURIComponent(eventId), {
        method: "GET",
        headers: {"Accept":"text/event-stream"},
        signal: controller.signal,
        credentials: "omit"
      });
      if (!response.ok) throw new Error("Serwer głosu odpowiedział kodem " + response.status + ".");
      if (!response.body) throw new Error("Brak strumienia odpowiedzi serwera głosu.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      while (true) {
        const {value, done} = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, {stream:true}).replace(/\r\n/g, "\n");

        let boundary;
        while ((boundary = buffer.indexOf("\n\n")) !== -1) {
          const block = buffer.slice(0, boundary);
          buffer = buffer.slice(boundary + 2);
          const eventLine = block.split("\n").find(line => line.startsWith("event:"));
          const dataLines = block.split("\n").filter(line => line.startsWith("data:"));
          const eventName = eventLine ? eventLine.slice(6).trim() : "";
          const dataText = dataLines.map(line => line.slice(5).trim()).join("\n");

          if (eventName === "error") {
            let message = dataText || "Błąd syntezy głosu.";
            try { message = JSON.parse(dataText); } catch (_) {}
            throw new Error(typeof message === "string" ? message : JSON.stringify(message));
          }

          if (eventName === "complete") {
            let payload;
            try { payload = JSON.parse(dataText); }
            catch (_) { throw new Error("Serwer zwrócił nieczytelną odpowiedź."); }
            const item = Array.isArray(payload) ? payload[0] : payload;
            let candidate = typeof item === "string"
              ? item
              : item && (item.url || item.path || (item.audio && (item.audio.url || item.audio.path)));
            if (typeof candidate !== "string" || !candidate) {
              throw new Error("Serwer nie zwrócił gotowego nagrania.");
            }
            if (/^https?:\/\//i.test(candidate)) return candidate;
            if (candidate.startsWith("/gradio_api/") || candidate.startsWith("/file=")) {
              return new URL(candidate, API).href;
            }
            return new URL("/gradio_api/file=" + candidate, API).href;
          }
        }
      }
      throw new Error("Połączenie zakończyło się przed otrzymaniem nagrania.");
    } catch (error) {
      if (error && error.name === "AbortError") {
        throw new Error("Serwer głosu zbyt długo przygotowywał nagranie. Spróbuj ponownie.");
      }
      throw error;
    } finally {
      window.clearTimeout(timer);
    }
  }

  async function requestAudio(text, title, referencePath) {
    const data = referencePath
      ? [text, controlText(title), {path:referencePath, meta:{_type:"gradio.FileData"}}, false, "", 2.0, false, false]
      : [text, controlText(title), null, false, "", 2.0, false, false];

    const response = await fetch(API + "/gradio_api/call/generate", {
      method:"POST",
      mode:"cors",
      credentials:"omit",
      headers:{"Content-Type":"application/json", "Accept":"application/json"},
      body:JSON.stringify({data})
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error("Nie udało się wysłać tekstu do lektora (HTTP " + response.status + "). " + detail.slice(0,180));
    }
    const queued = await response.json();
    if (!queued.event_id) throw new Error("Silnik nie przyjął zlecenia.");
    return getCompletedEvent(queued.event_id);
  }

  async function decodeAndResample(url) {
    const response = await fetch(url, {mode:"cors", credentials:"omit"});
    if (!response.ok) throw new Error("Nie udało się pobrać wygenerowanej mowy (HTTP " + response.status + ").");
    const bytes = await response.arrayBuffer();
    if (!audioContext) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) throw new Error("Ta przeglądarka nie obsługuje przetwarzania audio.");
      audioContext = new Ctx();
    }
    const decoded = await audioContext.decodeAudioData(bytes.slice(0));
    const outputLength = Math.max(1, Math.ceil(decoded.duration * TARGET_RATE));
    const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OfflineCtx) throw new Error("Ta przeglądarka nie obsługuje składania nagrań.");
    const offline = new OfflineCtx(1, outputLength, TARGET_RATE);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start(0);
    const rendered = await offline.startRendering();
    return rendered.getChannelData(0).slice();
  }

  function encodeWav(floatSamples) {
    const buffer = new ArrayBuffer(44 + floatSamples.length * 2);
    const view = new DataView(buffer);
    const write = (offset, value) => {
      for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i));
    };
    write(0,"RIFF");
    view.setUint32(4,36 + floatSamples.length * 2,true);
    write(8,"WAVE");
    write(12,"fmt ");
    view.setUint32(16,16,true);
    view.setUint16(20,1,true);
    view.setUint16(22,1,true);
    view.setUint32(24,TARGET_RATE,true);
    view.setUint32(28,TARGET_RATE * 2,true);
    view.setUint16(32,2,true);
    view.setUint16(34,16,true);
    write(36,"data");
    view.setUint32(40,floatSamples.length * 2,true);
    let offset=44;
    for (let i=0;i<floatSamples.length;i++,offset+=2) {
      const sample=Math.max(-1,Math.min(1,floatSamples[i]));
      view.setInt16(offset,sample<0?sample*32768:sample*32767,true);
    }
    return new Blob([buffer],{type:"audio/wav"});
  }

  async function uploadReference(wavBlob) {
    const form = new FormData();
    form.append("files", wavBlob, "matka-ziemia-reference.wav");
    const response = await fetch(API + "/gradio_api/upload", {
      method:"POST", mode:"cors", credentials:"omit", body:form
    });
    if (!response.ok) throw new Error("Nie można utrwalić barwy głosu.");
    const payload = await response.json();
    const file = Array.isArray(payload) ? payload[0] : payload;
    const path = typeof file === "string" ? file : file && file.path;
    if (!path) throw new Error("Serwer nie przyjął nagrania referencyjnego.");
    return path;
  }

  function pcmToMp3(encoder, floatSamples, output) {
    const blockSize = 1152;
    for (let offset=0; offset<floatSamples.length; offset+=blockSize) {
      const end=Math.min(offset+blockSize,floatSamples.length);
      const pcm=new Int16Array(end-offset);
      for (let i=offset;i<end;i++) {
        const value=Math.max(-1,Math.min(1,floatSamples[i]));
        pcm[i-offset]=value<0?value*32768:value*32767;
      }
      const encoded=encoder.encodeBuffer(pcm);
      if (encoded && encoded.length) output.push(new Uint8Array(encoded));
    }
  }

  function addSilence(encoder, milliseconds, output) {
    const sampleCount=Math.round(TARGET_RATE*milliseconds/1000);
    const silence=new Float32Array(sampleCount);
    pcmToMp3(encoder,silence,output);
  }

  function releaseButtons() {
    active=false;
    prologueButton.disabled=false;
    fullButton.disabled=false;
  }

  async function createAudiobook(fullBook) {
    if (active) return;
    if (typeof chapters === "undefined" || !Array.isArray(chapters)) {
      status.textContent="Nie znaleziono tekstu audiobooka.";
      return;
    }

    active=true;
    prologueButton.disabled=true;
    fullButton.disabled=true;
    resumeButton.hidden=true;
    downloadLink.hidden=true;
    if (currentUrl) {
      URL.revokeObjectURL(currentUrl);
      currentUrl=null;
    }
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    progressBar.style.width="0%";
    status.textContent="Przygotowuję narrację…";
    setProgress(0,"Przygotowuję jeden plik audio.");

    try {
      await ensureMp3Encoder();
      const encoder=new window.lamejs.Mp3Encoder(1,TARGET_RATE,MP3_BITRATE);
      const mp3Parts=[];
      const sourceChapters=fullBook?chapters:chapters.slice(0,1);
      const parts=[];

      sourceChapters.forEach((chapter,chapterIndex)=>{
        const limit=chapterIndex===0?480:780;
        const texts=splitIntoParts(chapter.text,limit);
        texts.forEach((text,index)=>{
          parts.push({
            text,
            title:chapter.title,
            lastInChapter:index===texts.length-1
          });
        });
      });

      if (!parts.length) throw new Error("Tekst audiobooka jest pusty.");

      let referencePath=null;
      const total=parts.length;

      for (let i=0;i<total;i++) {
        const part=parts[i];
        const percent=(i/total)*83;
        setProgress(percent,"Tworzę całą narrację. Proszę pozostawić tę stronę otwartą.");
        status.textContent=fullBook?"Generuję audiobook…":"Przygotowuję próbkę głosu…";

        const audioUrl=await requestAudio(part.text,part.title,referencePath);
        const pcm=await decodeAndResample(audioUrl);

        if (i===0 && total>1) {
          try {
            const wav=encodeWav(pcm);
            referencePath=await uploadReference(wav);
          } catch (referenceError) {
            console.warn("Nie udało się ustawić referencji głosu; używam stałego opisu barwy.",referenceError);
          }
        }

        pcmToMp3(encoder,pcm,mp3Parts);
        addSilence(encoder,part.lastInChapter?1000:260,mp3Parts);

        const done=((i+1)/total)*83;
        setProgress(done,"Tworzę jeden ciągły plik audio. "+Math.round(done)+"%");

        await pause(180);
      }

      setProgress(88,"Łączę i finalizuję nagranie…");
      const tail=encoder.flush();
      if (tail && tail.length) mp3Parts.push(new Uint8Array(tail));

      const mp3Blob=new Blob(mp3Parts,{type:"audio/mpeg"});
      if (mp3Blob.size<10000) throw new Error("Gotowy plik MP3 jest nieprawidłowo mały.");

      currentUrl=URL.createObjectURL(mp3Blob);
      audio.src=currentUrl;
      audio.playbackRate=selectedRate();
      audio.load();

      downloadLink.href=currentUrl;
      downloadLink.download=fullBook?"wolanie-matki-ziemi.mp3":"wolanie-matki-ziemi-proba.mp3";
      downloadLink.hidden=false;
      downloadLink.textContent=fullBook?"⬇ Pobierz cały audiobook MP3":"⬇ Pobierz próbkę MP3";

      setProgress(100,"Gotowy jeden plik MP3. Możesz go odtworzyć albo pobrać.");
      status.textContent=fullBook?"Cały audiobook gotowy.":"Próbka głosu gotowa.";
      resumeButton.textContent="▶ ODTWÓRZ GOTOWE NAGRANIE";
      resumeButton.hidden=false;

      try {
        await audio.play();
        resumeButton.hidden=true;
      } catch (_) {
        status.textContent="Gotowe. Kliknij „Odtwórz gotowe nagranie”.";
      }
    } catch (error) {
      console.error(error);
      status.textContent="Nie udało się utworzyć nagrania.";
      setProgress(0,error && error.message ? error.message : "Wystąpił błąd. Spróbuj ponownie.");
    } finally {
      releaseButtons();
    }
  }

  prologueButton.addEventListener("click",()=>createAudiobook(false));
  fullButton.addEventListener("click",()=>createAudiobook(true));

  resumeButton.addEventListener("click",()=>{
    audio.play().then(()=>{
      resumeButton.hidden=true;
      status.textContent="Odtwarzanie gotowego nagrania.";
    }).catch(error=>{
      status.textContent="Przeglądarka nie pozwoliła uruchomić dźwięku: "+(error.message||"kliknij przycisk ▶ w odtwarzaczu");
    });
  });
})();
