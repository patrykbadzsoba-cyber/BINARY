(() => {
'use strict';
const $=id=>document.getElementById(id);
const ENDPOINT_KEY='binare-haspa-worker-url';
let endpoint=(localStorage.getItem(ENDPOINT_KEY)||'').replace(/\/$/,'');
let history=[],lastReply='',busy=false,recognition=null;
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
function status(s){$('status').textContent=s;}
function speak(text,lang='pl-PL'){if(!('speechSynthesis'in window)){status('Odtwarzanie głosu niedostępne');return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang;u.rate=0.96;u.pitch=1;speechSynthesis.speak(u);}
function stop(){if(recognition){try{recognition.stop()}catch{}}if('speechSynthesis'in window)speechSynthesis.cancel();$('mic').classList.remove('listening');}
function askWorkerUrl(){const value=prompt('Wpisz adres wdrożonego Cloudflare Worker BINARE:');if(value){endpoint=value.trim().replace(/\/$/,'');localStorage.setItem(ENDPOINT_KEY,endpoint);}return !!endpoint;}
const instructions='Jesteś głosowym pomocnikiem Marka w przygotowaniu rozmowy z Hamburger Sparkasse (Haspa). Rozmawiaj z Markiem po polsku, prostym językiem, krótkimi zdaniami. Marek woli mówić niż pisać. Pomagaj mu zrozumieć pytania banku i przygotowywać krótkie, poprawne wypowiedzi po niemiecku. Kontekst: Marek ma konto w Haspa, umowę o pracę i regularne wpływy wynagrodzenia. Celem jest uzyskanie od banku informacji o możliwości kredytu gotówkowego i wymaganych dokumentach. Nie obiecuj przyznania kredytu ani nie udawaj pracownika banku. Nie proś o hasła, PIN, TAN, kody SMS, pełne numery kont/kart ani dane logowania. Nie proś o przesyłanie wyciągów ani dokumentów z danymi wrażliwymi. Nie inicjuj przelewów, wniosków, umów ani innych wiążących działań. Jeśli Marek chce coś wysłać do banku, przygotuj tekst po niemiecku i poproś go o samodzielne sprawdzenie oraz wysłanie. Wyjaśnij jasno, że nie widzisz bankowości ani czatu Haspa.';
async function answer(text){
 if(!endpoint&&!askWorkerUrl())throw Error('Nie ustawiono adresu serwera.');
 const userMessage=instructions+'\n\nWypowiedź Marka: '+text;
 const messages=[...history,{role:'user',content:userMessage}].slice(-20);
 const response=await fetch(endpoint+'/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({messages})});
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw Error(data.error||'Nie udało się połączyć z pomocnikiem.');
 if(typeof data.reply!=='string'||!data.reply.trim())throw Error('Pomocnik nie zwrócił odpowiedzi.');
 const reply=data.reply.trim();history.push({role:'user',content:text},{role:'assistant',content:reply});history=history.slice(-20);
 return reply;
}
function listen(){
 if(!SpeechRecognition){status('Ta przeglądarka nie obsługuje rozpoznawania mowy.');$('reply').textContent='Na tym urządzeniu rozpoznawanie mowy nie jest dostępne. Otwórz tę stronę w przeglądarce obsługującej mikrofon i Speech Recognition.';speak($('reply').textContent);return;}
 if(busy)return;
 stop();recognition=new SpeechRecognition();recognition.lang='pl-PL';recognition.interimResults=true;recognition.continuous=false;
 let finalText='';
 recognition.onstart=()=>{status('Słucham…');$('mic').classList.add('listening');$('transcript').textContent='Słucham. Mów teraz.';};
 recognition.onresult=event=>{let interim='';for(let i=event.resultIndex;i<event.results.length;i++){const value=event.results[i][0].transcript;if(event.results[i].isFinal)finalText+=value+' ';else interim+=value;}$('transcript').textContent=(finalText+interim).trim()||'Słucham…';};
 recognition.onerror=event=>{status(event.error==='not-allowed'?'Brak zgody na mikrofon':'Błąd mikrofonu');$('mic').classList.remove('listening');};
 recognition.onend=async()=>{ $('mic').classList.remove('listening');const text=finalText.trim();if(!text){status('Gotowy');return;}busy=true;$('mic').disabled=true;status('Myślę…');try{$('reply').textContent='Chwileczkę, przygotowuję odpowiedź.';const reply=await answer(text);lastReply=reply;$('reply').textContent=reply;$('repeat').disabled=false;status('Odpowiadam głosem…');speak(reply);setTimeout(()=>{if(!speechSynthesis.speaking)status('Gotowy · możesz mówić dalej');},500);}catch(error){$('reply').textContent=error.message;status('Wymaga konfiguracji');speak(error.message);}finally{busy=false;$('mic').disabled=false;}};
 try{recognition.start();}catch(e){status('Nie można uruchomić mikrofonu');}
}
$('mic').addEventListener('click',listen);
$('stop').addEventListener('click',()=>{stop();status('Zatrzymano');});
$('repeat').addEventListener('click',()=>{if(lastReply)speak(lastReply);});
if(!SpeechRecognition){status('Sprawdzam obsługę mikrofonu…');}
})();