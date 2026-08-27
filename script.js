(() => {
    const app = document.getElementById('app');

    const IMG = 'assets/images/';
    const AUD = 'assets/audio/';

    /* Música de fundo do jogo */
    const backgroundMusic = new Audio(AUD + 'musica-fundo.mp3');

    backgroundMusic.loop = true;
    backgroundMusic.volume = 0.08;
    const state = {
        screen: 'menu',
        player: { name: '', school: '', age: '' },
        volume: 3,
        score: 0,
        currentAudio: null,
        memoryTimer: null,
    };
    const volLevels = [0, 0.25, 0.55, 0.8];
    function stopAudio() {
        if (state.currentAudio) {
            state.currentAudio.pause();
            state.currentAudio.currentTime = 0;
            state.currentAudio = null;
        }
    }
    function playAudio(file, opts = {}) {
        stopAudio();
        const a = new Audio(AUD + file);
        a.volume = opts.volume ?? volLevels[state.volume];
        a.preload = 'auto';
        state.currentAudio = a;
        const attempt = () => a.play().catch(() => { });
        a.play().catch(() => {
            const retry = () => {
                attempt();
                document.removeEventListener('pointerdown', retry);
                document.removeEventListener('keydown', retry);
            };
            document.addEventListener('pointerdown', retry, { once: true });
            document.addEventListener('keydown', retry, { once: true });
        });
        a.onended = () => {
            if (state.currentAudio === a)
                state.currentAudio = null;
        };
        return a;
    }
    function bg(file) {
        return `<img class="bg" src="${IMG}${file}" alt="" draggable="false">`;
    }
    function go(screen) {
        stopAudio();
        if (state.memoryTimer) {
            clearInterval(state.memoryTimer);
            state.memoryTimer = null;
        }
        state.screen = screen;
        render();
    }
    function render() {
        switch (state.screen) {
            case 'menu': return renderMenu();
            case 'data': return renderData();
            case 'level1': return renderLevel(1);
            case 'q1': return renderQ1();
            case 'level2': return renderLevel(2);
            case 'q2': return renderQ2();
            case 'level3': return renderLevel(3);
            case 'q3': return renderQ3();
            case 'final': return renderFinal();
            case 'memory': return renderMemory();
        }
    }
    function renderMenu() {
        app.innerHTML = `
      <section class="screen menu">
        ${bg('ChatGPT_Image_26_de_ago._de_2026__21_00_15.webp')}
        <div class="title-card">
          <h1>CapiQuiz</h1>
          <p>Aprender é uma aventura!</p>
        </div>
        <div class="menu-buttons">
          <button id="start" class="game-btn btn-green pulse">▶&nbsp; Iniciar</button>
          <button id="options" class="game-btn btn-blue">⚙&nbsp; Opções</button>
          <button id="exit" class="game-btn btn-red">✕&nbsp; Sair</button>
        </div>
      </section>`;
        playAudio('titulo.mp3', { volume: 0.6 });
        document.getElementById('start').onclick = () => {
            state.score = 0;

            backgroundMusic.currentTime = 0;
            backgroundMusic.play().catch(() => { });

            go('data');
        };
        document.getElementById('options').onclick = showOptions;
        document.getElementById('exit').onclick = () => {
            stopAudio();
            window.close();
            setTimeout(() => alert('Você pode fechar esta aba para sair do CapiQuiz.'), 100);
        };
    }
    function showOptions() {
        const wrap = document.createElement('div');
        wrap.id = 'optionsOverlay';
        wrap.className = 'overlay';
        wrap.innerHTML = `
      <div class="modal options-modal">
        <button class="modal-close" id="closeOptions">✕</button>
        <h2 style="text-align:center;color:#e67700;font-size:2rem;margin:0 0 20px">⚙ Opções</h2>
        <p style="font-weight:800;text-align:center;color:#666">Volume do Som</p>
        <div class="volume-dots">
          <button class="round" id="volMinus">−</button>
          <div class="dots">
            ${[1, 2, 3].map(i => `<span class="dot ${i <= state.volume ? 'on' : ''}" style="width:${18 + i * 4}px;height:${18 + i * 4}px"></span>`).join('')}
          </div>
          <button class="round" id="volPlus">+</button>
        </div>
        <div class="quick">
          ${['🔇 Silenciar', '🔈 Baixo', '🔉 Médio', '🔊 Alto'].map((l, i) => `<button data-v="${i}" class="${state.volume === i ? 'active' : ''}" style="background:${['#f87171', '#60a5fa', '#facc15', '#4ade80'][i]}">${l}</button>`).join('')}
        </div>
        <button id="confirmOptions" class="game-btn btn-green" style="width:100%;margin-top:20px;font-size:1.15rem">✓ Confirmar</button>
      </div>`;
        app.appendChild(wrap);
        const refresh = () => { wrap.remove(); showOptions(); };
        document.getElementById('closeOptions').onclick = () => wrap.remove();
        document.getElementById('confirmOptions').onclick = () => wrap.remove();
        document.getElementById('volMinus').onclick = () => { state.volume = Math.max(0, state.volume - 1); refresh(); };
        document.getElementById('volPlus').onclick = () => { state.volume = Math.min(3, state.volume + 1); refresh(); };
        wrap.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { state.volume = Number(b.dataset.v); refresh(); });
    }
    function renderData() {
        app.innerHTML = `
      <section class="screen center">
        ${bg('ChatGPT_Image_26_de_ago._de_2026__21_00_15.webp')}
        <div class="card data-card">
          <div class="data-head">
            <img class="avatar-large" src="${IMG}cappy-pergunta.webp" alt="Cappy">
            <div class="speech tail-left" style="flex:1">
              Olá! Eu sou a <span style="color:#ec4899">Cappy</span>! Poderia me responder algumas perguntas? 😊
              <div style="font-size:.75rem;color:#9ca3af;margin-top:5px">(opcional — pode pular se quiser)</div>
            </div>
          </div>
          <div class="fields">
            ${field('name', '😊', 'Seu nome', 'Como você se chama?', 'text')}
            ${field('school', '🏫', 'Sua escola', 'Nome da escola', 'text')}
            ${field('age', '🎂', 'Sua idade', 'Quantos anos você tem?', 'number')}
          </div>
          <button id="continueData" class="game-btn btn-yellow pulse" style="width:100%">Continuar ▶</button>
        </div>
      </section>`;
        playAudio('ola-eu-sou-a-capi.mp3');
        ['name', 'school', 'age'].forEach(k => {
            const el = document.getElementById(k);
            el.value = state.player[k];
            el.oninput = () => state.player[k] = el.value;
        });
        document.getElementById('continueData').onclick = () => go('level1');
    }
    function field(id, icon, label, placeholder, type) {
        return `<div class="field"><label for="${id}">${icon} ${label}</label><input id="${id}" type="${type}" placeholder="${placeholder}"></div>`;
    }
    const LEVELS = {
        1: { label: 'fácil', color: '#51cf66', shadow: '#2b8a3e', audio: 'nivel-facil.mp3', next: 'q1' },
        2: { label: 'médio', color: '#fcc419', shadow: '#e67700', audio: 'nivel-medio.mp3', next: 'q2' },
        3: { label: 'difícil', color: '#f03e3e', shadow: '#c92a2a', audio: 'nivel-dificil.mp3', next: 'q3' }
    };
    function renderLevel(n) {
        const d = LEVELS[n];
        app.innerHTML = `
      <section class="screen center">
        ${bg('ChatGPT_Image_26_de_ago._de_2026__21_00_15.webp')}
        <div class="card level-card">
          <div class="level-strip" style="background:linear-gradient(135deg,${d.color},${d.shadow})"></div>
          <div class="level-mascot-wrap">
            <div class="arc-title">Vamos para o nível ${d.label}!</div>
            <img class="level-mascot" src="${IMG}cappy-explica__o.webp" alt="Cappy">
          </div>
          <p class="sub">vamos ver do que você é capaz!</p>
          <button id="nextLevel" class="game-btn" style="width:100%;background:linear-gradient(135deg,${d.color},${d.shadow});box-shadow:0 5px 0 ${d.shadow}">Continuar ▶</button>
        </div>
      </section>`;
        playAudio(d.audio);
        document.getElementById('nextLevel').onclick = () => go(d.next);
    }
    function renderQ1() {
        const q = { phase: 'idle', wrong: null, selected: null };
        const answers = [
            { img: 'pocao-laranja.webp', correct: true, top: '28%', left: '68%' },
            { img: 'pocao-rosa.webp', correct: false, top: '28%', left: '82%' },
            { img: 'pocao-verde.webp', correct: false, top: '62%', left: '68%' },
            { img: 'pocao-azul.webp', correct: false, top: '62%', left: '82%' }
        ];
        function score() { return q.phase === 'correct_first' ? 1 : q.phase === 'correct_hint' ? .5 : 0; }
        function done() { return ['correct_first', 'correct_hint', 'wrong_final'].includes(q.phase); }
        function text() {
            if (q.phase === 'wrong_final')
                return `Que pena... A mistura de <span style="color:#ca8a04">amarelo</span> com <span style="color:#dc2626">vermelho</span> dá <span style="color:#f97316">laranja</span>!`;
            if (q.phase === 'hint')
                return `Quase! Dica: essa cor lembra uma <span style="color:#f97316">laranja</span> bem gostosa!`;
            if (q.phase.startsWith('correct'))
                return `Muito bem! A mistura de <span style="color:#ca8a04">amarelo</span> com <span style="color:#dc2626">vermelho</span> dá <span style="color:#f97316">laranja</span>!`;
            return `Hora da magia! A Capi Maga misturou uma poção <span style="color:#dc2626">vermelha</span> com uma poção <span style="color:#ca8a04">amarela</span>. Você consegue descobrir qual será a nova cor da poção?`;
        }
        function draw(first = false) {
            app.innerHTML = `<section class="screen">
        ${bg(q.phase === 'idle' ? 'cenario-pocao-cores.webp' : 'cenario-pocao-cores-misturada.webp')}<div class="tint"></div>
        <div class="capi-maga"><img src="${IMG}capi-maga.webp" alt="Capi Maga"></div>
        <div class="bubble q1">${text()}</div>
        ${answers.map((a, i) => `<div class="potion-wrap" style="top:${a.top};left:${a.left}"><img class="cloud" src="${IMG}nuvem.webp" alt=""><button class="choice-img ${q.wrong === i ? 'choice-wrong' : ''} ${q.selected === i && a.correct ? 'choice-right' : ''}" data-a="${i}" ${done() || (q.phase === 'hint' && q.wrong === i) ? 'disabled' : ''}>${q.selected === i && a.correct ? '<span class="mark ok">✓</span>' : ''}${q.wrong === i ? '<span class="mark bad">✕</span>' : ''}<img src="${IMG}${a.img}" alt=""></button></div>`).join('')}
        ${done() ? `<div class="bottom-bar">${q.phase.startsWith('correct') ? `<div class="score-badge">⭐ +${score()} ponto!</div>` : ''}<button id="q1next" class="game-btn btn-yellow" style="font-size:1.15rem">Próxima pergunta ▶</button></div>` : ''}
      </section>`;
            app.querySelectorAll('[data-a]').forEach(btn => btn.onclick = () => answer(Number(btn.dataset.a)));
            if (done())
                document.getElementById('q1next').onclick = () => { state.score += score(); go('level2'); };
            if (first)
                playAudio('pergunta-1.mp3');
        }
        function answer(i) {
            if (done() || (q.phase === 'hint' && q.wrong === i))
                return;
            if (answers[i].correct) {
                q.selected = i;
                q.phase = q.phase === 'idle' ? 'correct_first' : 'correct_hint';
                playAudio('acerto-pergunta-1.mp3');
            }
            else {
                q.wrong = i;
                if (q.phase === 'idle') {
                    q.phase = 'hint';
                    playAudio('dica-pergunta-1.mp3');
                }
                else {
                    q.phase = 'wrong_final';
                    playAudio('erro-pergunta-1.mp3');
                }
            }
            draw();
        }
        draw(true);
    }
    function renderQ2() {
        const q = { phase: 'idle', x: 44, y: 55, drag: false, startX: 0, startY: 0, baseX: 44, baseY: 55 };
        function done() { return ['correct_first', 'correct_hint', 'wrong_final'].includes(q.phase); }
        function score() { return q.phase === 'correct_first' ? 1 : q.phase === 'correct_hint' ? .5 : 0; }
        function bubble() {
            if (q.phase === 'hint')
                return 'Quase! Pense no lugar onde vamos para aprender coisas novas.'; if (q.phase.startsWith('correct'))
                return 'Isso mesmo! O professor trabalha na escola e ajuda seus alunos a aprender!'; if (q.phase === 'wrong_final')
                return 'Que pena! O professor trabalha na escola e ajuda seus alunos a aprender!'; return 'O professor está indo trabalhar. Arraste-o para o lugar certo!';
        }
        function colors() {
            if (q.phase === 'hint')
                return ['#fff9db', '#fcc419']; if (done())
                return ['#f0fff4', '#74c69d']; return ['rgba(255,252,240,.97)', '#e8c44a'];
        }
        function draw(first = false) {
            const [bgb, bor] = colors();
            app.innerHTML = `<section id="q2screen" class="screen">
      ${bg('ChatGPT_Image_26_de_ago._de_2026__21_21_18.webp')}<div class="tint"></div>
      ${!done() ? '<div class="drop-zone drop-school"></div><div class="drop-zone drop-cinema"></div>' : ''}
      <div class="avatar-circle"><img src="${IMG}cappy-explica__o.webp" alt="Cappy"></div>
      <div class="bubble q23" style="background:${bgb};border-color:${bor}">${bubble()}</div>
      <div id="prof" class="professor" style="left:${q.x}%;top:${q.y}%;cursor:${done() ? 'default' : 'grab'}"><img src="${IMG}professor.webp" alt="Professor"></div>
      ${done() ? `<div class="bottom-bar">${q.phase.startsWith('correct') ? `<div class="score-badge">⭐ +${score()} ponto!</div>` : ''}<button id="q2next" class="game-btn btn-yellow" style="font-size:1.15rem">Próxima pergunta ▶</button></div>` : ''}
      </section>`;
            const scr = document.getElementById('q2screen'), prof = document.getElementById('prof');
            if (!done()) {
                prof.onpointerdown = e => { q.drag = true; q.startX = e.clientX; q.startY = e.clientY; q.baseX = q.x; q.baseY = q.y; prof.setPointerCapture(e.pointerId); prof.style.cursor = 'grabbing'; };
                scr.onpointermove = e => {
                    if (!q.drag)
                        return; const r = scr.getBoundingClientRect(); q.x = Math.max(2, Math.min(88, q.baseX + (e.clientX - q.startX) / r.width * 100)); q.y = Math.max(10, Math.min(78, q.baseY + (e.clientY - q.startY) / r.height * 100)); prof.style.left = q.x + '%'; prof.style.top = q.y + '%';
                };
                scr.onpointerup = () => {
                    if (!q.drag)
                        return; q.drag = false; if (q.x < 45) {
                            q.phase = q.phase === 'idle' ? 'correct_first' : 'correct_hint';
                            q.x = 14;
                            q.y = 52;
                            playAudio('acerto-pergunta-2.mp3');
                            draw();
                        }
                    else if (q.x > 52) {
                        if (q.phase === 'idle') {
                            q.phase = 'hint';
                            q.x = 44;
                            q.y = 55;
                            playAudio('dica-pergunta-2.mp3');
                        }
                        else {
                            q.phase = 'wrong_final';
                            q.x = 14;
                            q.y = 52;
                            playAudio('erro-pergunta-2.mp3');
                        }
                        draw();
                    }
                };
            }
            if (done())
                document.getElementById('q2next').onclick = () => { state.score += score(); go('level3'); };
            if (first)
                playAudio('pergunta-2.mp3');
        }
        draw(true);
    }
    function renderQ3() {
        const q = { phase: 'idle', wrong: null, selected: null };
        const animals = [
            { img: 'rato.webp', correct: false, bottom: '10%', left: '4%', width: 'clamp(90px,13%,150px)' },
            { img: 'gato.webp', correct: true, bottom: '8%', left: '24%', width: 'clamp(130px,18%,220px)' },
            { img: 'avestruz.webp', correct: false, bottom: '6%', left: '42%', width: 'clamp(150px,20%,250px)' },
            { img: 'macaco.webp', correct: false, bottom: '8%', left: '64%', width: 'clamp(130px,18%,220px)' }
        ];
        function done() { return ['correct_first', 'correct_hint', 'wrong_final'].includes(q.phase); }
        function score() { return q.phase === 'correct_first' ? 1 : q.phase === 'correct_hint' ? .5 : 0; }
        function bubble() {
            if (q.phase === 'hint')
                return 'Ops! Escute mais uma vez e tente denovo!'; if (q.phase.startsWith('correct'))
                return 'Acertou! É o gato! O som que ele faz é chamado de miado.'; if (q.phase === 'wrong_final')
                return 'Que pena, a resposta era o gato! O som que ele faz é chamado de miado.'; return 'Escute com atenção! Qual animal faz esse som?';
        }
        function draw(first = false) {
            const bgb = q.phase === 'hint' ? 'rgba(255,249,219,.97)' : done() ? 'rgba(240,255,244,.97)' : 'rgba(255,252,240,.97)', bor = q.phase === 'hint' ? '#fcc419' : done() ? '#74c69d' : '#e8c44a';
            app.innerHTML = `<section class="screen">
      ${bg('ChatGPT_Image_26_de_ago._de_2026__21_39_15.webp')}<div class="tint"></div>
      <div class="avatar-circle"><img src="${IMG}cappy-explica__o.webp" alt="Cappy"></div>
      <div class="bubble q23" style="background:${bgb};border-color:${bor}">${bubble()}</div>
      <button id="sound" class="sound-btn cat-sound-highlight">
  <img src="${IMG}icone-botao-som.webp" alt="Ouvir som">
</button>
      ${animals.map((a, i) => `<button class="animal ${q.wrong === i ? 'choice-wrong' : ''} ${q.selected === i && a.correct ? 'choice-right' : ''}" data-animal="${i}" style="bottom:${a.bottom};left:${a.left};width:${a.width}" ${done() || (q.phase === 'hint' && q.wrong === i) ? 'disabled' : ''}>${q.selected === i && a.correct ? '<span class="mark ok">✓</span>' : ''}${q.wrong === i ? '<span class="mark bad">✕</span>' : ''}<img src="${IMG}${a.img}" alt=""></button>`).join('')}
      ${done() ? `<div class="bottom-bar">${q.phase.startsWith('correct') ? `<div class="score-badge">⭐ +${score()} ponto!</div>` : ''}<button id="q3next" class="game-btn btn-yellow" style="font-size:1.15rem">Próxima pergunta ▶</button></div>` : ''}
      </section>`;
            document.getElementById('sound').onclick = () => {
                const b = document.getElementById('sound');

                b.classList.remove('cat-sound-highlight');
                b.classList.add('playing');

                const a = playAudio('miado-gato.mp3');

                a.onended = () => {
                    b.classList.remove('playing');
                };
            };
            app.querySelectorAll('[data-animal]').forEach(btn => btn.onclick = () => answer(Number(btn.dataset.animal)));
            if (done())
                document.getElementById('q3next').onclick = () => { state.score += score(); go('final'); };
            if (first)
                playAudio('pergunta-3.mp3');
        }
        function answer(i) {
            if (done() || (q.phase === 'hint' && q.wrong === i))
                return; if (animals[i].correct) {
                    q.selected = i;
                    q.phase = q.phase === 'idle' ? 'correct_first' : 'correct_hint';
                    playAudio('acerto-pergunta-3.mp3');
                }
            else {
                q.selected = i;
                q.wrong = i;
                if (q.phase === 'idle') {
                    q.phase = 'hint';
                    playAudio('dica-pergunta-3.mp3');
                }
                else {
                    q.phase = 'wrong_final';
                    playAudio('erro-pergunta-3.mp3');
                }
            } draw();
        }
        draw(true);
    }
    function renderFinal() {
        app.innerHTML = `<section class="screen center">
    ${bg('ChatGPT_Image_26_de_ago._de_2026__21_00_15.webp')}
    <div class="final-column">
      <div class="hero-wrap"><div class="hero-title">JOGO DA MEMÓRIA</div><img class="hero" src="${IMG}capi-heroi.webp" alt="Capi Heroína"></div>
      <div class="final-yellow"><img class="watermark" src="${IMG}SUPER-CAPI.webp" alt=""><p class="label">DESAFIO FINAL</p></div>
      <div class="info-pill">Enfrente o chefão e dobre seus pontos<br>A Capi conta com você</div>
      <button id="startMemory" class="game-btn btn-green pulse" style="width:100%;margin-top:13px">COMEÇAR DESAFIO &gt;</button>
    </div>
  </section>`;
        playAudio('menu-desafio-final.wav');
        document.getElementById('startMemory').onclick = () => go('memory');
    }
    function shuffle(a) {
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        } return a;
    }
    function renderMemory() {
        const pairsImgs = ['gato.webp', 'rato.webp', 'macaco.webp', 'avestruz.webp', 'pocao-laranja.webp', 'pocao-rosa.webp'];
        const m = { deck: shuffle(pairsImgs.flatMap((img, pairId) => [{ uid: pairId * 2, pairId, img, flipped: false, matched: false }, { uid: pairId * 2 + 1, pairId, img, flipped: false, matched: false }])), selected: [], locked: false, pairs: 0, moves: 0, time: 60, result: null };
        function draw() {
            const color = m.time <= 15 ? '#f03e3e' : m.time <= 30 ? '#fcc419' : '#51cf66';
            const shadow = m.time <= 15 ? '#c92a2a' : m.time <= 30 ? '#e67700' : '#2b8a3e';
            app.innerHTML = `<section class="screen">${bg('ChatGPT_Image_26_de_ago._de_2026__21_00_15.webp')}<div class="tint" style="background:rgba(0,0,0,.2)"></div>
        <div class="timer ${m.time <= 15 && !m.result ? 'pulse' : ''}" style="background:linear-gradient(135deg,${color},${shadow})"><b>${m.time}</b><small>seg</small></div>
        <div class="memory-grid">${m.deck.map(c => `<div class="mem-card ${c.flipped ? 'flipped' : ''} ${c.matched ? 'matched' : ''}" data-card="${c.uid}"><div class="mem-inner"><div class="mem-face mem-back">?</div><div class="mem-face mem-front"><img src="${IMG}${c.img}" alt=""></div></div></div>`).join('')}</div>
        <div class="counters"><div class="counter" style="background:linear-gradient(135deg,#845ef7,#5f3dc4);box-shadow:0 4px 0 #3b27a1">🃏 ${m.pairs}/${pairsImgs.length} pares</div><div class="counter" style="background:linear-gradient(135deg,#4dabf7,#1c7ed6);box-shadow:0 4px 0 #1864ab">🔄 ${m.moves} jogadas</div></div>
        ${m.result ? resultModal() : ''}
      </section>`;
            app.querySelectorAll('[data-card]').forEach(el => el.onclick = () => flip(Number(el.dataset.card)));
            const finish = document.getElementById('finishGame');
            if (finish)
                finish.onclick = () => { state.score = 0; go('menu'); };
        }
        function flip(uid) {
  if (m.locked || m.result) {
    return;
  }

  const c = m.deck.find((x) => x.uid === uid);

  if (!c || c.flipped || c.matched) {
    return;
  }

  const cardElement = document.querySelector(
    `[data-card="${uid}"]`
  );

  if (!cardElement) {
    return;
  }

  /* Anima a carta virando */
  cardElement.classList.add('flipped');

  c.flipped = true;
  m.selected.push(uid);

  if (m.selected.length < 2) {
    return;
  }

  m.moves++;

  const [a, b] = m.selected.map((id) =>
    m.deck.find((x) => x.uid === id)
  );

  m.selected = [];

  /* ACERTOU O PAR */
  if (a.pairId === b.pairId) {
    a.matched = true;
    b.matched = true;

    m.pairs++;

    setTimeout(() => {
      draw();

      if (m.pairs === pairsImgs.length) {
        setTimeout(() => {
          finish('win');
        }, 450);
      }
    }, 550);

    return;
  }

  /* ERROU O PAR */
  m.locked = true;

  setTimeout(() => {
    const cardA = document.querySelector(
      `[data-card="${a.uid}"]`
    );

    const cardB = document.querySelector(
      `[data-card="${b.uid}"]`
    );

    /* Anima as duas cartas desvirando */
    if (cardA) {
      cardA.classList.remove('flipped');
    }

    if (cardB) {
      cardB.classList.remove('flipped');
    }

    setTimeout(() => {
      a.flipped = false;
      b.flipped = false;

      m.locked = false;

      draw();
    }, 550);
  }, 900);
}
        function finish(result) {
            if (m.result)
                return; m.result = result; if (state.memoryTimer) {
                    clearInterval(state.memoryTimer);
                    state.memoryTimer = null;
                } playAudio(result === 'win' ? 'desafio-concluido.mp3' : 'desafio-falho.mp3'); draw();
        }
        function resultModal() { const win = m.result === 'win', final = win ? state.score * 2 : state.score; return `<div class="overlay"><div class="modal result-modal"><img class="result-capi" src="${IMG}${win ? 'cappy-explica__o.webp' : 'cappy-pergunta.webp'}" alt="Cappy"><h2 class="result-title" style="color:${win ? '#2f9e44' : '#c92a2a'}">${win ? 'Parabéns!' : 'Que pena!'}</h2><p style="font-weight:800;color:#555">${win ? 'Você completou antes do tempo acabar!' : 'O tempo acabou. Tente da próxima vez!'}</p><div class="stats"><div class="stat" style="background:linear-gradient(135deg,#845ef7,#5f3dc4)"><b>${m.pairs}/${pairsImgs.length}</b>Pares</div><div class="stat" style="background:linear-gradient(135deg,#4dabf7,#1c7ed6)"><b>${m.moves}</b>Jogadas</div><div class="stat" style="background:linear-gradient(135deg,#fcc419,#e67700)"><b>${win ? state.score + '×2 = ' + final : state.score}</b>Pontos</div></div>${win ? '<p style="color:#2f9e44;font-weight:900">Seus pontos foram DOBRADOS!</p>' : ''}<button id="finishGame" class="game-btn ${win ? 'btn-green' : 'btn-yellow'}" style="width:100%;margin-top:15px">Finalizar ▶</button></div></div>`; }
        state.memoryTimer = setInterval(() => {
            if (m.result)
                return; m.time--; if (m.time <= 0) {
                    m.time = 0;
                    finish('timeout');
                }
            else
                draw();
        }, 1000);
        draw();
    }
    render();
})();
