// Reusable quiz: reads the session key from <main data-session="...">,
// draws questions at random from its bank in questions.js,
// shuffles the answers, and lets players share their score.
(function () {
  var main = document.querySelector('[data-session]');
  if (!main) return;

  var bank = (window.QUIZZES || {})[main.dataset.session] || [];
  var length = Math.min(window.QUIZ_LENGTH || 8, bank.length);
  var letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  var questions = [], idx = 0, score = 0, answered = false, order = [];

  function shuffled(list) {
    var a = list.slice();
    for (var k = a.length - 1; k > 0; k--) {
      var r = Math.floor(Math.random() * (k + 1));
      var t = a[k]; a[k] = a[r]; a[r] = t;
    }
    return a;
  }
  function range(n) { var a = []; for (var k = 0; k < n; k++) a.push(k); return a; }

  var el = function (id) { return document.getElementById(id); };
  var card = el('quiz-card'), result = el('result');
  var num = el('q-num'), total = el('q-total'), scoreEl = el('q-score');
  var bar = el('progress-bar'), questionEl = el('question'), choicesEl = el('choices');
  var feedback = el('feedback'), fbBox = el('feedback-box'), fbTitle = el('feedback-title'), fbWhy = el('feedback-why');
  var nextBtn = el('next'), finalScore = el('final-score'), finalMsg = el('final-msg');
  var shareBtn = el('share'), shareNote = el('share-note');

  function start() {
    questions = shuffled(bank).slice(0, length);
    idx = 0; score = 0;
    result.hidden = true;
    card.hidden = false;
    if (shareNote) shareNote.textContent = '';
    render();
  }

  function setProgress() {
    bar.style.width = ((idx + (answered ? 1 : 0)) / questions.length * 100) + '%';
  }

  function render() {
    var q = questions[idx];
    answered = false;
    num.textContent = idx + 1;
    total.textContent = questions.length;
    scoreEl.textContent = score;
    questionEl.textContent = q.q;
    feedback.hidden = true;
    choicesEl.innerHTML = '';

    order = shuffled(range(q.choices.length));
    order.forEach(function (i, pos) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice';
      btn.innerHTML = '<span class="choice-letter"></span><span class="choice-text"></span><span class="choice-mark"></span>';
      btn.querySelector('.choice-letter').textContent = letters[pos];
      btn.querySelector('.choice-text').textContent = q.choices[i];
      btn.addEventListener('click', function () { pick(i); });
      choicesEl.appendChild(btn);
    });
    setProgress();
  }

  function pick(i) {
    if (answered) return;
    answered = true;
    var q = questions[idx];
    var correct = i === q.answer;
    if (correct) score++;
    scoreEl.textContent = score;

    Array.prototype.forEach.call(choicesEl.children, function (btn, pos) {
      var j = order[pos];
      btn.disabled = true;
      if (j === q.answer) {
        btn.classList.add('correct');
        btn.querySelector('.choice-mark').textContent = 'Correct answer';
      } else if (j === i) {
        btn.classList.add('wrong');
        btn.querySelector('.choice-mark').textContent = 'Your answer';
      }
    });

    fbBox.className = 'feedback-box ' + (correct ? 'correct' : 'wrong');
    fbTitle.textContent = correct ? 'Correct!' : 'Not quite.';
    fbWhy.textContent = q.why;
    nextBtn.textContent = idx + 1 >= questions.length ? 'See my score' : 'Next question';
    feedback.hidden = false;
    setProgress();
    nextBtn.focus();
  }

  function finish() {
    card.hidden = true;
    result.hidden = false;
    var n = questions.length;
    finalScore.textContent = score + ' / ' + n;
    finalMsg.textContent = score === n ? 'Perfect score. You could teach this session.'
      : score >= n - 2 ? 'Great job. Replay for a new set of questions.'
      : 'Good start. Replay to get a new set of questions and try again.';
  }

  function share() {
    var title = (document.querySelector('.quiz-title h1') || {}).textContent || 'Semester Recap';
    var text = 'I scored ' + score + '/' + questions.length + ' on the "' + title.trim() + '" quiz. Can you beat me?';
    var url = location.href;
    if (navigator.share) {
      navigator.share({ title: 'Semester Recap', text: text, url: url }).catch(function () {});
      return;
    }
    var full = text + ' ' + url;
    var done = function () { shareNote.textContent = 'Copied! Paste it anywhere to share.'; };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(full).then(done, function () { shareNote.textContent = full; });
    } else {
      shareNote.textContent = full;
    }
  }

  nextBtn.addEventListener('click', function () {
    if (idx + 1 >= questions.length) finish();
    else { idx++; render(); }
  });
  el('replay').addEventListener('click', start);
  if (shareBtn) shareBtn.addEventListener('click', share);

  if (bank.length) start();
})();
